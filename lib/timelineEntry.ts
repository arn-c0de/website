import type { Localized, TimelineEntry, TimelineStatus, TimelineYouTube } from '@/timeline.config'
import type { Locale } from './i18n'
import { youtubeId } from './video'

/**
 * What can be said about a timeline entry from the entry alone. Nothing here
 * reads timeline.config.ts, so a page that is handed a few entries (the
 * overview) does not have to load all of them; lib/timeline.ts has the rest
 * and passes these on.
 */

const ORDER: TimelineStatus[] = ['planned', 'now', 'done']

export function hasVideo(entry: Pick<TimelineEntry, 'media'>) {
  return (entry.media ?? []).some((m) => 'youtube' in m || 'video' in m)
}

export function pick(value: Localized | undefined, locale: Locale): string {
  if (value === undefined) return ''
  return typeof value === 'string' ? value : value[locale]
}

/**
 * 'YYYY-MM' → "Oct 2026", 'YYYY-MM-DD' → "11 Oct 2026", in the page language.
 * A time after the day ('YYYY-MM-DDTHH:MM') only orders entries; it is not shown.
 */
export function formatTimelineDate(date: string, locale: Locale): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  if (!y || !m) return date
  const value = new Date(Date.UTC(y, m - 1, d || 1))
  return value.toLocaleDateString(locale === 'de' ? 'de-DE' : 'en-GB', {
    timeZone: 'UTC',
    ...(d ? { day: 'numeric' } : {}),
    month: 'short',
    year: 'numeric',
  })
}

/** Planned first, then in progress, then done; newest first inside each. */
export function sortTimeline(entries: readonly TimelineEntry[]): TimelineEntry[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const status = ORDER.indexOf(a.entry.status) - ORDER.indexOf(b.entry.status)
      if (status !== 0) return status
      const dateA = a.entry.date ?? ''
      const dateB = b.entry.date ?? ''
      if (dateA !== dateB) return dateA < dateB ? 1 : -1
      // Same day and no time to tell them apart: the order in the config,
      // where newer entries go on top.
      return a.index - b.index
    })
    .map(({ entry }) => entry)
}

/** Done and in-progress entries, newest first — what the overview calls "latest". */
export function latestEntries(entries: readonly TimelineEntry[], count: number): TimelineEntry[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => entry.status !== 'planned' && entry.date)
    .sort((a, b) => (a.entry.date! < b.entry.date! ? 1 : a.entry.date! > b.entry.date! ? -1 : a.index - b.index))
    .slice(0, count)
    .map(({ entry }) => entry)
}

/** Done and in-progress entries with a date get a page of their own. */
export function entryHasPage(entry: Pick<TimelineEntry, 'status' | 'date'>): boolean {
  return entry.status !== 'planned' && !!entry.date
}

/** Site-relative path of an entry's page, without the base path. */
export function entryPath(id: string): string {
  return `/timeline/${id}/`
}

/** Paragraphs of a localized text block, split on blank lines. */
export function paragraphs(value: Localized | undefined, locale: Locale): string[] {
  return pick(value, locale)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

/**
 * Tags with a page of their own: those on at least `min` posts, so a page
 * never lists a single post. Lowercased, most used first, then by name.
 */
export function tagPages(entries: readonly TimelineEntry[], min = 2): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const e of entries) {
    if (!entryHasPage(e)) continue
    for (const tag of new Set((e.tags ?? []).map(tagSlug))) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts]
    .filter(([, count]) => count >= min)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** A tag as it appears in a URL. */
export function tagSlug(tag: string): string {
  return tag.toLowerCase()
}

/** Site-relative path of a tag's page, without the base path. */
export function tagPath(tag: string): string {
  return `/timeline/tag/${tagSlug(tag)}/`
}

/** Posts carrying the tag, newest first. */
export function entriesWithTag(entries: readonly TimelineEntry[], tag: string): TimelineEntry[] {
  const slug = tagSlug(tag)
  return latestEntries(entries, Infinity).filter((e) => entryHasPage(e) && (e.tags ?? []).some((t) => tagSlug(t) === slug))
}

/**
 * Posts close to `entry`, for the end of its page: a shared tag counts one,
 * the same project two. Posts sharing nothing are left out; ties go to the
 * newer post.
 */
export function relatedEntries(entries: readonly TimelineEntry[], entry: TimelineEntry, count = 3): TimelineEntry[] {
  const tags = new Set((entry.tags ?? []).map(tagSlug))
  return latestEntries(entries, Infinity)
    .filter((e) => e.id !== entry.id && entryHasPage(e))
    .map((e, index) => ({
      e,
      index,
      score:
        (entry.project && e.project === entry.project ? 2 : 0) +
        new Set((e.tags ?? []).map(tagSlug).filter((t) => tags.has(t))).size,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, count)
    .map(({ e }) => e)
}

/** Site-relative path of a series' page, without the base path. */
export function seriesPath(key: string): string {
  return `/timeline/series/${key}/`
}

/**
 * The reason a video is 18+ on YouTube, or null when it plays embedded. For
 * entries that came through `allTimelineEntries` (lib/timeline.ts), which
 * resolves the rules of timeline.config.ts and writes the result onto the
 * video; an entry read straight from the config only knows its own flag.
 */
export function ageRestriction(video: TimelineYouTube): Localized | null {
  return video.ageRestricted ? (video.ageNote ?? { en: 'Age-restricted on YouTube (18+).', de: 'Auf YouTube ab 18 freigegeben.' }) : null
}

/**
 * The picture that stands for an entry: a poster, an image or nothing.
 * `sensitive` marks the poster of an 18+ video, which is shown blurred.
 */
export function entryVisual(entry: Pick<TimelineEntry, 'media' | 'images'>): { src: string; video: boolean; sensitive: boolean } | null {
  for (const m of [...(entry.media ?? []), ...(entry.images ?? [])]) {
    if ('src' in m) return { src: m.src, video: false, sensitive: false }
    if ('poster' in m && m.poster) {
      return { src: m.poster, video: true, sensitive: 'youtube' in m && ageRestriction(m) !== null }
    }
    if ('youtube' in m && youtubeId(m.youtube)) return null
  }
  return null
}
