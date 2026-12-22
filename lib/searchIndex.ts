import { series, type Localized, type TimelineEntry } from '@/timeline.config'
import { reviewYears } from './review'
import { allTimelineEntries, entryHasPage, latestEntries, tagPages } from './timeline'
import type { Project } from './types'

/** What the search finds beyond tabs and projects. */
export interface SearchIndex {
  /** Timeline posts, newest first; searched in both languages. */
  posts: TimelineEntry[]
  tags: { tag: string; count: number }[]
  series: { key: string; title: Localized; parts: number }[]
  years: string[]
}

/**
 * Built from the whole timeline, which is why it is a module of its own:
 * the search asks for it when it is first opened, not on every page load.
 */
export function buildSearchIndex(projects: readonly Pick<Project, 'name' | 'title'>[]): SearchIndex {
  const all = allTimelineEntries(projects)
  const posts = latestEntries(all, Infinity).filter(entryHasPage)
  return {
    posts,
    tags: tagPages(all),
    series: Object.entries(series)
      .map(([key, { title }]) => ({ key, title, parts: posts.filter((e) => e.series === key).length }))
      .filter((s) => s.parts > 1),
    years: reviewYears(posts),
  }
}
