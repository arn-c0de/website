import data from '@/data/commit-activity.json'

/** Commits across the public repositories in the week starting `week`. */
export interface CommitWeek {
  /** Sunday the week starts on, 'YYYY-MM-DD' (GitHub's week boundary). */
  week: string
  commits: number
  /** The week's commits per day, Sunday first; missing in files written before it was kept. */
  days?: number[]
}

/** One day of the heatmap. */
export interface CommitDay {
  /** 'YYYY-MM-DD', UTC. */
  date: string
  commits: number
}

/**
 * The last day the counts cover: the day they were fetched. The heatmap ends
 * there rather than at the visitor's clock, so the page reads the same in
 * the build and in every browser. Undefined for a file without a fetch time.
 */
export function commitsUntil(): string | undefined {
  return (data as { fetchedAt?: string | null }).fetchedAt?.slice(0, 10)
}

/** Written by scripts/fetch-activity.mjs at build time; empty without it. */
export function commitWeeks(): CommitWeek[] {
  return (data as { weeks: CommitWeek[] }).weeks
}

/** The weeks starting on or after `since` (epoch ms). */
export function weeksSince(weeks: readonly CommitWeek[], since: number): CommitWeek[] {
  return weeks.filter((w) => Date.parse(w.week) >= since)
}

export function commitSummary(weeks: readonly CommitWeek[]): { total: number; perWeek: number; peak: number } {
  const total = weeks.reduce((sum, w) => sum + w.commits, 0)
  return {
    total,
    perWeek: weeks.length ? Math.round((total / weeks.length) * 10) / 10 : 0,
    peak: Math.max(0, ...weeks.map((w) => w.commits)),
  }
}

/**
 * The weeks as columns of seven days, Sunday first, for the heatmap. Days
 * after `today` (the day the counts were fetched) are left out, so the current week is not padded with zeros
 * that have not happened yet. Empty when the file has no daily counts.
 */
export function commitDays(weeks: readonly CommitWeek[], today = '9999-12-31'): CommitDay[][] {
  if (!weeks.some((w) => w.days?.length === 7)) return []
  return weeks.map((w) => {
    const start = Date.parse(w.week)
    return (w.days ?? [0, 0, 0, 0, 0, 0, 0])
      .map((commits, i) => ({ date: new Date(start + i * 86_400_000).toISOString().slice(0, 10), commits }))
      .filter((d) => d.date <= today)
  })
}

/** Heat level 0–4 of a day, scaled to the busiest day so one burst does not wash out the rest. */
export function heatLevel(commits: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (commits <= 0 || max <= 0) return 0
  return Math.min(4, Math.max(1, Math.ceil((Math.sqrt(commits) / Math.sqrt(max)) * 4))) as 1 | 2 | 3 | 4
}
