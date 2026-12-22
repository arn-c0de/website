import type { TimelineEntry } from '@/timeline.config'
import type { CommitWeek } from './commits'
import { entryHasPage, hasVideo, latestEntries, tagPages } from './timelineEntry'
import type { Project } from './types'

/** A year gets a review once it has this many posts. */
export const REVIEW_MIN_POSTS = 3

/** Site-relative path of a year's review, without the base path. */
export function reviewPath(year: string): string {
  return `/review/${year}/`
}

function postsOf(entries: readonly TimelineEntry[], year: string): TimelineEntry[] {
  return latestEntries(entries, Infinity)
    .filter((e) => entryHasPage(e) && e.date!.startsWith(`${year}-`))
    .reverse()
}

/** The years with a review, newest first. */
export function reviewYears(entries: readonly TimelineEntry[], min = REVIEW_MIN_POSTS): string[] {
  const counts = new Map<string, number>()
  for (const e of entries) {
    if (!entryHasPage(e)) continue
    const year = e.date!.slice(0, 4)
    counts.set(year, (counts.get(year) ?? 0) + 1)
  }
  return [...counts]
    .filter(([, n]) => n >= min)
    .map(([year]) => year)
    .sort()
    .reverse()
}

export interface YearReview {
  year: string
  /** The year's posts, oldest first, the way the year went. */
  posts: TimelineEntry[]
  /** Posts per month, January first. */
  months: number[]
  videos: number
  /** Projects written about, most posts first; `project` is missing for a name the list does not know. */
  projects: { name: string; project?: Project; count: number }[]
  /** Tags with a page of their own that the year's posts carry, most used in the year first. */
  tags: { tag: string; count: number }[]
  /** Public repositories created in the year, oldest first. */
  started: Project[]
  /** Commits across the public repositories in the year; 0 when the build had no activity data. */
  commits: number
}

export function yearReview(
  entries: readonly TimelineEntry[],
  projects: readonly Project[],
  weeks: readonly CommitWeek[],
  year: string,
): YearReview {
  const posts = postsOf(entries, year)
  const months = Array.from({ length: 12 }, () => 0)
  for (const e of posts) months[Number(e.date!.slice(5, 7)) - 1]++

  const perProject = new Map<string, number>()
  for (const e of posts) if (e.project) perProject.set(e.project, (perProject.get(e.project) ?? 0) + 1)

  // Only tags that have a page anywhere on the site, counted within the year.
  const linkable = new Set(tagPages(entries).map((t) => t.tag))
  const tags = tagPages(posts, 1).filter((t) => linkable.has(t.tag))

  return {
    year,
    posts,
    months,
    videos: posts.filter(hasVideo).length,
    projects: [...perProject]
      .map(([name, count]) => ({ name, project: projects.find((p) => p.name === name), count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    tags,
    started: projects
      .filter((p) => !p.isPrivate && p.created_at?.startsWith(`${year}-`))
      .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    commits: weeks.filter((w) => w.week.startsWith(`${year}-`)).reduce((sum, w) => sum + w.commits, 0),
  }
}
