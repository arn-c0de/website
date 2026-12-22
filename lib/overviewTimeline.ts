import { qlinkHelp, type Localized, type TimelineEntry, type TimelineStatus } from '@/timeline.config'
import { snapshotProjects } from './github'
import { ageRestriction, allTimelineEntries, entryVisual, hasVideo, latestEntries } from './timeline'

/** One of the overview's "latest" cards: only what the card shows. */
export interface OverviewPost {
  id: string
  status: TimelineStatus
  date?: string
  title: Localized
  project?: string
  visual: { src: string; sensitive: boolean } | null
  video: boolean
  /** An 18+ video: the card says so. */
  restricted: boolean
}

/** What the overview shows of the timeline. */
export interface OverviewTimeline {
  latest: OverviewPost[]
  counts: Record<TimelineStatus, number>
  help: NonNullable<TimelineEntry['help']>
}

/**
 * Worked out at build time and handed to the overview as data, so the start
 * page does not have to download every timeline entry in both languages to
 * show three of them. The timeline tab and the search load the full list
 * when they are opened.
 */
export function overviewTimeline(count = 3): OverviewTimeline {
  const entries = allTimelineEntries(snapshotProjects())
  const counts: Record<TimelineStatus, number> = { planned: 0, now: 0, done: 0 }
  for (const e of entries) counts[e.status] += 1
  return {
    latest: latestEntries(entries, count).map((e) => {
      const visual = entryVisual(e)
      return {
        id: e.id,
        status: e.status,
        date: e.date,
        title: e.title,
        project: e.project,
        visual: visual && { src: visual.src, sensitive: visual.sensitive },
        video: hasVideo(e),
        restricted: (e.media ?? []).some((m) => 'youtube' in m && ageRestriction(m) !== null),
      }
    }),
    counts,
    help: qlinkHelp,
  }
}
