import { plannedNote, type Localized, type TimelineEntry, type TimelineMedia, type TimelineYouTube } from '@/timeline.config'
import { snapshotProjects } from './github'
import type { CommitWeek } from './commits'
import { reviewYears, yearReview, type YearReview } from './review'
import { allTimelineEntries, seriesOf, seriesPages } from './timeline'
import { entriesWithTag, entryHasPage, hasVideo, latestEntries, relatedEntries, sortTimeline, tagPages, tagSlug } from './timelineEntry'

/**
 * What the prerendered pages show of the timeline, worked out at build time
 * and handed to their components as data. A post's page gets its own entry
 * and the few it links to instead of downloading every entry in both
 * languages to find them.
 */

/** As much of an entry as a card (components/PostCard.tsx) or a link to it shows. */
export type CardEntry = Pick<TimelineEntry, 'id' | 'status' | 'date' | 'title' | 'project'> & Partial<Pick<TimelineEntry, 'media' | 'images' | 'when'>>

export function cardEntry(e: TimelineEntry): CardEntry {
  // The first picture or video stands for the entry. A video further down
  // and any 18+ video stay too, so the card still says "video" and "18+".
  const all = [...(e.media ?? []), ...(e.images ?? [])]
  const isVideo = (m: (typeof all)[number]) => 'youtube' in m || 'video' in m
  const firstVideo = all.findIndex(isVideo)
  const media = all.filter((m, i) => i === 0 || i === firstVideo || ('youtube' in m && m.ageRestricted))
  return { id: e.id, status: e.status, date: e.date, title: e.title, project: e.project, ...(e.when ? { when: e.when } : {}), ...(media.length ? { media } : {}) }
}

let cached: TimelineEntry[] | null = null
/** Every entry, built once per build process. */
export function allEntries(): TimelineEntry[] {
  return (cached ??= allTimelineEntries(snapshotProjects()))
}

/** Of `tags`, those with a page of their own (as slugs). */
export function linkedTags(tags: readonly string[] = []): string[] {
  const pages = new Set(tagPages(allEntries()).map((t) => t.tag))
  return [...new Set(tags.map(tagSlug))].filter((t) => pages.has(t))
}

export interface PostData {
  entry: TimelineEntry
  newer: CardEntry | null
  older: CardEntry | null
  related: CardEntry[]
  series: { key: string; title: Localized; index: number; parts: CardEntry[] } | null
  linkedTags: string[]
}

export function postData(id: string): PostData | null {
  // Newest first, as the feed and the overview order them.
  const posts = latestEntries(allEntries(), Infinity).filter(entryHasPage)
  const index = posts.findIndex((e) => e.id === id)
  if (index === -1) return null
  const entry = posts[index]
  const newer = index > 0 ? posts[index - 1] : null
  const older = index < posts.length - 1 ? posts[index + 1] : null
  const partOf = seriesOf(posts, entry)
  return {
    entry,
    newer: newer && cardEntry(newer),
    older: older && cardEntry(older),
    // Older and newer are linked on the page already; related posts skip them.
    related: relatedEntries(posts.filter((e) => e !== older && e !== newer), entry).map(cardEntry),
    series: partOf && { key: partOf.key, title: partOf.title, index: partOf.index, parts: partOf.parts.map(cardEntry) },
    linkedTags: linkedTags(entry.tags),
  }
}

/** A project's entries for its page, in the timeline's own order. */
export function projectEntries(name: string): CardEntry[] {
  return sortTimeline(allEntries())
    .filter((e) => e.project === name)
    .map(cardEntry)
}

export interface TagData {
  posts: CardEntry[]
  others: { tag: string; count: number }[]
}

export function tagData(tag: string): TagData {
  const all = allEntries()
  return { posts: entriesWithTag(all, tag).map(cardEntry), others: tagPages(all).filter((p) => p.tag !== tag) }
}

export interface SeriesData {
  title: Localized
  parts: CardEntry[]
  others: { key: string; title: Localized; parts: number }[]
}

export function seriesData(key: string): SeriesData | null {
  const all = seriesPages(allEntries())
  const current = all.find((s) => s.key === key)
  if (!current) return null
  return {
    title: current.title,
    parts: current.parts.map(cardEntry),
    others: all.filter((s) => s.key !== key).map((s) => ({ key: s.key, title: s.title, parts: s.parts.length })),
  }
}

export type ReviewData = Omit<YearReview, 'posts'> & { posts: CardEntry[]; others: string[] }

export function reviewData(year: string, weeks: readonly CommitWeek[]): ReviewData {
  const all = allEntries()
  const review = yearReview(all, snapshotProjects(), weeks, year)
  return { ...review, posts: review.posts.map(cardEntry), others: reviewYears(all).filter((y) => y !== year) }
}

/** A card plus the entry's short text, for where a post is introduced. */
export type TeaserEntry = CardEntry & Pick<TimelineEntry, 'text'>

export interface QLinkData {
  now: CardEntry[]
  /** Soonest first. */
  planned: CardEntry[]
  /** Newest first. */
  done: CardEntry[]
  /** The done entries with a video, newest first. */
  videos: CardEntry[]
  newest: { entry: TeaserEntry; video: TimelineYouTube } | null
  /** Posts the page features, each with the picture it shows. */
  highlights: { entry: TeaserEntry; image?: TimelineMedia }[]
  systemTests: CardEntry[]
  plannedNote: Localized
}

/** What the QLink page shows of its entries; which posts it features is decided here. */
export function qlinkData(repo: string): QLinkData {
  const entries = allEntries().filter((e) => e.project === repo)
  const done = latestEntries(entries, Infinity).filter((e) => e.status === 'done')
  const videos = done.filter(hasVideo)
  const newestVideo = videos[0]?.media?.find((m): m is TimelineYouTube => 'youtube' in m)
  const teaser = (e: TimelineEntry): TeaserEntry => ({ ...cardEntry(e), text: e.text })
  const byId = (id: string) => entries.find((e) => e.id === id)
  return {
    now: entries.filter((e) => e.status === 'now').map(cardEntry),
    planned: entries
      .filter((e) => e.status === 'planned')
      .sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'))
      .map(cardEntry),
    done: done.map(cardEntry),
    videos: videos.map(cardEntry),
    newest: videos[0] && newestVideo ? { entry: teaser(videos[0]), video: newestVideo } : null,
    highlights: [
      { id: 'qlink-a-new-river-fluid-system-for-the', imageIndex: 0 },
      { id: 'qlink-buildings-break-apart-in-explosions', imageIndex: 1 },
      { id: 'qlink-infirmary-medical-care', imageIndex: 0 },
    ].flatMap(({ id, imageIndex }) => {
      const entry = byId(id)
      return entry ? [{ entry: teaser(entry), image: entry.media?.[imageIndex] }] : []
    }),
    systemTests: ['brief-e0fe61fcf0b04af3bbc227500443ccd4', 'brief-6e7e1060a4a24cd3a220fde0680b7f67', 'qlink-rain-puddle-reflections'].flatMap((id) => {
      const entry = byId(id)
      return entry ? [cardEntry(entry)] : []
    }),
    plannedNote,
  }
}
