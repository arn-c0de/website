/**
 * Sums the weekly and daily commit counts of every public repository over
 * the last year into data/commit-activity.json, for the stack tab's commit
 * chart and the overview's heatmap.
 *
 *   node --import ./scripts/test-setup.mjs scripts/fetch-activity.mjs
 *
 * Uses GitHub's /stats/commit_activity, which answers 202 while it computes
 * the numbers for a repository it has not counted lately; those are asked
 * again a few times and left out if they never arrive. The deploy workflow
 * runs this with its GITHUB_TOKEN. It never fails the build: without the
 * API, the committed file (empty) is used and the chart stays hidden.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '../projects.config.ts'
import { pageProjects } from '../lib/projectPages.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const file = join(root, 'data', 'commit-activity.json')

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'arn-c0de-site' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/** The repository's 52 weeks, or null when GitHub has no numbers for it. */
async function weeksOf(repo) {
  // About a minute in all: a repository pushed since GitHub last counted it
  // is exactly the one whose numbers take longest, and matter most.
  const ATTEMPTS = 8
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const res = await fetch(`https://api.github.com/repos/${config.username}/${repo}/stats/commit_activity`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    })
    if (res.status === 202) {
      if (attempt < ATTEMPTS - 1) await wait(Math.min(2_000 * (attempt + 1), 12_000))
      continue
    }
    if (!res.ok) throw new Error(String(res.status))
    const body = await res.json()
    return Array.isArray(body) ? body : null
  }
  return null
}

async function main() {
  const totals = new Map()
  const dayTotals = new Map()
  let counted = 0
  const repos = pageProjects().map((p) => p.name)
  // Ask for all of them first: a 202 starts GitHub's computation, so the
  // retries below find most of them ready.
  const results = await Promise.allSettled(repos.map((repo) => weeksOf(repo)))
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.warn(`  ${repos[i]}: ${result.reason.message}`)
      return
    }
    if (!result.value) {
      console.warn(`  ${repos[i]}: still being counted by GitHub, left out`)
      return
    }
    counted += 1
    for (const { week, total, days } of result.value) {
      totals.set(week, (totals.get(week) ?? 0) + total)
      const sum = dayTotals.get(week) ?? [0, 0, 0, 0, 0, 0, 0]
      if (Array.isArray(days)) days.forEach((n, i) => (sum[i] += n))
      dayTotals.set(week, sum)
    }
  })

  if (counted === 0) {
    console.warn('activity: no repository answered — keeping the stored file')
    return
  }
  // A stored file that covers more repositories is the better picture.
  try {
    const stored = JSON.parse(readFileSync(file, 'utf8'))
    if (stored.weeks?.length && !stored.sample && stored.repos > counted && Date.now() - Date.parse(stored.fetchedAt) < 3 * 86_400_000) {
      console.warn(`activity: only ${counted} of ${repos.length} answered, the stored file has ${stored.repos} — keeping it`)
      return
    }
  } catch {
    /* no stored file to compare with */
  }
  // GitHub serves a quiet repository's year as it last counted it, which can
  // end months ago. Only the year up to the newest week is kept, so stale
  // windows do not stretch the chart backwards.
  const newest = Math.max(...totals.keys())
  const weeks = [...totals.entries()]
    .filter(([week]) => week > newest - 52 * 7 * 86_400)
    .sort((a, b) => a[0] - b[0])
    .map(([week, commits]) => ({
      week: new Date(week * 1000).toISOString().slice(0, 10),
      commits,
      // Sunday first, as GitHub counts them.
      days: dayTotals.get(week),
    }))
  writeFileSync(file, `${JSON.stringify({ fetchedAt: new Date().toISOString(), repos: counted, weeks }, null, 2)}\n`)
  console.log(`activity: ${weeks.length} weeks from ${counted} of ${repos.length} repositories`)
}

main().catch((error) => console.warn(`activity: skipped — ${error.message}`))
