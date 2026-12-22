/**
 * A repository's numbers over time: stars, forks, commits, and since the
 * daily snapshots began also watchers and open issues.
 *
 * `data/repo-history.json` is written by scripts/snapshot-history.mjs. The
 * first run for a repository rebuilds its past from GitHub (when each current
 * star and fork was given, when each commit was made); every run after that
 * adds one point for the day, and only when a number changed. So a point is
 * a change, and a number holds until the next point.
 */

export const HISTORY_METRICS = ['stars', 'forks', 'commits', 'watchers', 'issues'] as const
export type HistoryMetric = (typeof HISTORY_METRICS)[number]

export interface HistoryPoint {
  /** 'YYYY-MM-DD' (UTC). */
  date: string
  /** Left out of rebuilt days when GitHub did not hand out the list of stars or forks. */
  stars?: number
  forks?: number
  commits: number
  /** Only in daily snapshots: the past cannot be rebuilt for these. */
  watchers?: number
  issues?: number
}

export interface RepoHistory {
  /** Day the past was rebuilt from GitHub, 'YYYY-MM-DD'. */
  backfilled?: string
  points: HistoryPoint[]
}

export interface HistoryFile {
  updatedAt: string | null
  repos: Record<string, RepoHistory>
}

/** What the rebuild reads from GitHub: one ISO timestamp per star, fork and commit. */
export interface PastEvents {
  created: string
  /** null when GitHub refused the list: the rebuilt days then carry no such number. */
  stars: string[] | null
  forks: string[] | null
  /** Dates of the commits fetched, newest first or in any order. */
  commits: string[]
  /** Commits on the default branch today; more than `commits.length` when the fetch was cut short. */
  commitTotal: number
}

const day = (iso: string) => iso.slice(0, 10)

/** How many of the sorted days fall on or before `date`. */
function countUpTo(sorted: readonly string[], date: string): number {
  let lo = 0
  let hi = sorted.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (sorted[mid] <= date) lo = mid + 1
    else hi = mid
  }
  return lo
}

/**
 * One point per day on which a star, fork or commit happened, counted up to
 * that day. When the commit list was cut short, the days before its oldest
 * commit cannot be counted and are left out rather than guessed.
 */
export function rebuildPast(events: PastEvents): HistoryPoint[] {
  const stars = (events.stars ?? []).map(day).sort()
  const forks = (events.forks ?? []).map(day).sort()
  const commits = events.commits.map(day).sort()
  const missing = Math.max(0, events.commitTotal - commits.length)
  const created = day(events.created)
  const from = missing > 0 && commits.length ? commits[0] : created

  const days = [...new Set([created, ...stars, ...forks, ...commits])].filter((d) => d >= from).sort()
  const points: HistoryPoint[] = []
  for (const date of days) {
    const point: HistoryPoint = {
      date,
      ...(events.stars && { stars: countUpTo(stars, date) }),
      ...(events.forks && { forks: countUpTo(forks, date) }),
      commits: missing + countUpTo(commits, date),
    }
    const last = points.at(-1)
    if (!last || last.stars !== point.stars || last.forks !== point.forks || last.commits !== point.commits) {
      points.push(point)
    }
  }
  return points
}

function sameNumbers(a: HistoryPoint, b: HistoryPoint): boolean {
  return HISTORY_METRICS.every((m) => a[m] === b[m])
}

/**
 * Adds today's snapshot. Nothing changes when every number is what the last
 * point says; a second run on the same day replaces that day's point.
 */
export function addSnapshot(points: readonly HistoryPoint[], snapshot: HistoryPoint): HistoryPoint[] {
  const kept = points.filter((p) => p.date < snapshot.date)
  const last = kept.at(-1)
  if (last && sameNumbers(last, snapshot)) return kept.length === points.length ? [...points] : kept
  return [...kept, snapshot]
}

/** The metrics a repository has numbers for, in display order. */
export function metricsOf(points: readonly HistoryPoint[]): HistoryMetric[] {
  return HISTORY_METRICS.filter((m) => points.some((p) => typeof p[m] === 'number'))
}

/** The points that carry `metric`, as date and value. */
export function seriesOf(points: readonly HistoryPoint[], metric: HistoryMetric): { date: string; value: number }[] {
  return points
    .filter((p) => typeof p[metric] === 'number')
    .map((p) => ({ date: p.date, value: p[metric] as number }))
}

/**
 * Change of a series over the `days` up to `until` (the day of the last
 * snapshot; the last point's day without it), or of all of it. A series that
 * begins inside that window is measured from its first point: the number was
 * not zero before the record started, it was just not recorded.
 */
export function changeOver(series: readonly { date: string; value: number }[], days?: number, until?: string | null): number {
  if (series.length === 0) return 0
  const last = series.at(-1)!
  if (days === undefined) return last.value - series[0].value
  const end = until && until > last.date ? until : last.date
  const since = new Date(Date.parse(`${end}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10)
  const before = series.findLast((p) => p.date <= since) ?? series[0]
  return last.value - before.value
}

/** One repository's history, newest data last; empty when none was recorded. */
export function historyOf(file: HistoryFile, repo: string): HistoryPoint[] {
  return file.repos[repo]?.points ?? []
}

/**
 * The file as JSON with one point per line, so a daily snapshot is a one-line
 * diff instead of eight.
 */
export function serializeHistory(file: HistoryFile): string {
  const names = Object.keys(file.repos).sort((a, b) => a.localeCompare(b))
  const repos = names.map((name) => {
    const { backfilled, points } = file.repos[name]
    const head = backfilled ? `      "backfilled": ${JSON.stringify(backfilled)},\n` : ''
    const lines = points.map((p) => `        ${JSON.stringify(p)}`).join(',\n')
    return `    ${JSON.stringify(name)}: {\n${head}      "points": [${points.length ? `\n${lines}\n      ` : ''}]\n    }`
  })
  return `{\n  "updatedAt": ${JSON.stringify(file.updatedAt)},\n  "repos": {${repos.length ? `\n${repos.join(',\n')}\n  ` : ''}}\n}\n`
}
