import videoData from '@/data/videos.json'
import timeline, { series, youtube, type Localized, type TimelineEntry } from '@/timeline.config'
import type { Project } from './types'
import { isAgeRestricted, videoEntries } from './videos'
import type { VideoData } from './youtube-feed'
import { youtubeId } from './video'
import { entryHasPage, latestEntries } from './timelineEntry'

export * from './timelineEntry'

/** The hand-written entries plus the channel's videos, fetched at build time. */
export function allTimelineEntries(projects: readonly Pick<Project, 'name' | 'title'>[]): TimelineEntry[] {
  const stored = (videoData as VideoData).videos
  return [...timeline.map((entry) => withFetchedPosters(entry, stored)), ...videoEntries(stored, youtube, projects, timeline)].map(withAgeResolved)
}

const AGE_NOTE: Localized = youtube.ageRestricted?.note ?? { en: 'Age-restricted on YouTube (18+).', de: 'Auf YouTube ab 18 freigegeben.' }

/**
 * Whether each YouTube video is 18+ is decided here, once, from the entry's
 * own flag and the rules in `youtube.ageRestricted`, and written onto the
 * video with the reason. From then on an entry says it by itself
 * (`ageRestriction` in lib/timelineEntry.ts), so a page that is handed a few
 * entries does not need the settings — or the rest of the timeline — to
 * show them.
 */
function withAgeResolved(entry: TimelineEntry): TimelineEntry {
  if (!entry.media?.some((m) => 'youtube' in m)) return entry
  return {
    ...entry,
    media: entry.media.map((m) => {
      if (!('youtube' in m)) return m
      const { ageRestricted: flagged, ageNote: _, ...video } = m
      return isAgeRestricted(youtubeId(m.youtube), m.title, flagged, youtube.ageRestricted)
        ? { ...video, ageRestricted: true, ageNote: AGE_NOTE }
        : video
    }),
  }
}

/**
 * A YouTube video placed by hand has no thumbnail of its own; once the
 * deploy has fetched the channel, it borrows the local copy from there, so
 * the entry shows the real still without the page asking YouTube for it.
 */
function withFetchedPosters(entry: TimelineEntry, stored: VideoData['videos']): TimelineEntry {
  if (!entry.media?.some((m) => 'youtube' in m && !m.poster)) return entry
  return {
    ...entry,
    media: entry.media.map((m) => {
      if (!('youtube' in m) || m.poster) return m
      const id = youtubeId(m.youtube)
      const poster = stored.find((v) => v.id === id)?.poster
      return poster ? { ...m, poster } : m
    }),
  }
}

/**
 * The series a post belongs to: its title, the parts oldest first and where
 * the post sits among them. Null without a series, or while it is the only
 * part with a page.
 */
export function seriesOf(
  entries: readonly TimelineEntry[],
  entry: TimelineEntry,
  known: Record<string, { title: Localized }> = series,
): { key: string; title: Localized; parts: TimelineEntry[]; index: number } | null {
  const key = entry.series
  if (!key || !known[key]) return null
  const parts = latestEntries(entries, Infinity)
    .filter((e) => e.series === key && entryHasPage(e))
    .reverse()
  const index = parts.findIndex((e) => e.id === entry.id)
  return parts.length > 1 && index >= 0 ? { key, title: known[key].title, parts, index } : null
}

/** Every series with a page: those with at least two posts, in the order the config names them. */
export function seriesPages(
  entries: readonly TimelineEntry[],
  known: Record<string, { title: Localized }> = series,
): { key: string; title: Localized; parts: TimelineEntry[] }[] {
  return Object.entries(known)
    .map(([key, { title }]) => ({
      key,
      title,
      parts: latestEntries(entries, Infinity)
        .filter((e) => e.series === key && entryHasPage(e))
        .reverse(),
    }))
    .filter(({ parts }) => parts.length > 1)
}
