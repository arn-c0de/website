/**
 * The timeline tab's filters in the query string, next to `?tab=timeline`,
 * so a filtered view can be shared and survives a reload:
 * `?tab=timeline&project=QLink-preview&year=2026&status=done`, and
 * `&series=qlink-weather` for the posts of one series.
 * Unknown values fall back to "all", so an old link never shows nothing.
 */

export type StatusFilter = 'all' | 'planned' | 'now' | 'done' | 'video'

export interface TimelineFilters {
  project: string
  year: string
  status: StatusFilter
  /** Key of a series, or 'all'. */
  series: string
}

const STATUSES: StatusFilter[] = ['all', 'planned', 'now', 'done', 'video']

export function readFilters(
  search: string,
  projects: readonly string[],
  years: readonly string[],
  seriesKeys: readonly string[] = [],
): TimelineFilters {
  const params = new URLSearchParams(search)
  const project = params.get('project') ?? 'all'
  const year = params.get('year') ?? 'all'
  const status = (params.get('status') ?? 'all') as StatusFilter
  const series = params.get('series') ?? 'all'
  return {
    project: projects.includes(project) ? project : 'all',
    year: years.includes(year) ? year : 'all',
    status: STATUSES.includes(status) ? status : 'all',
    series: seriesKeys.includes(series) ? series : 'all',
  }
}

/** `search` with the filters set; "all" leaves its parameter out. Other parameters are kept. */
export function writeFilters(search: string, filters: TimelineFilters): string {
  const params = new URLSearchParams(search)
  for (const key of ['project', 'year', 'status', 'series'] as const) {
    if (filters[key] === 'all') params.delete(key)
    else params.set(key, filters[key])
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}
