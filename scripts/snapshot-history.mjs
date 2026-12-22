/**
 * Records each public project's stars, forks, commits, watchers and open
 * issues into data/repo-history.json, for the history chart on its page.
 *
 *   GITHUB_TOKEN=… node --import ./scripts/test-setup.mjs scripts/snapshot-history.mjs
 *
 * A repository seen for the first time gets its past rebuilt: when each of
 * its current stars and forks was given, and when each commit on the default
 * branch was made (stars taken back and deleted forks are not in GitHub's
 * lists, so the past only ever shows what still counts). After that, every
 * run adds one point for the day, and only when a number changed.
 *
 * `.github/workflows/history.yml` runs this every day and commits the file.
 * A repository that does not answer keeps what it had; when none answers,
 * the file is left alone.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '../projects.config.ts'
import { pageProjects } from '../lib/projectPages.ts'
import { addSnapshot, rebuildPast, serializeHistory } from '../lib/history.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const file = join(root, 'data', 'repo-history.json')
const API = 'https://api.github.com'
/** Commit pages fetched for a rebuild (100 each); older days are left out. */
const MAX_COMMIT_PAGES = 100

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'arn-c0de-site' }
let token = process.env.HISTORY_TOKEN || process.env.GITHUB_TOKEN
if (token) headers.Authorization = `Bearer ${token}`

const today = new Date().toISOString().slice(0, 10)

async function get(path, accept) {
  const ask = () =>
    fetch(`${API}${path}`, {
      headers: accept ? { ...headers, Accept: accept } : headers,
      signal: AbortSignal.timeout(20_000),
    })
  let res = await ask()
  // An expired HISTORY_TOKEN answers 401 to everything; the workflow's own
  // token still reads all but the stargazer lists.
  if (res.status === 401 && token === process.env.HISTORY_TOKEN && process.env.GITHUB_TOKEN && token !== process.env.GITHUB_TOKEN) {
    console.warn('history: HISTORY_TOKEN was refused (expired?) — going on with GITHUB_TOKEN')
    token = process.env.GITHUB_TOKEN
    headers.Authorization = `Bearer ${token}`
    process.exitCode = 1 // the snapshot is still taken, but the run shows red
    res = await ask()
  }
  // A rate limit also answers 403 (or 429), and is not GitHub refusing the list.
  if ((res.status === 403 || res.status === 429) && (res.headers.get('x-ratelimit-remaining') === '0' || res.headers.has('retry-after'))) {
    throw new Error(`${path}: rate limited`)
  }
  return res
}

async function json(path, accept) {
  const res = await get(path, accept)
  if (!res.ok) throw new Error(`${path}: ${res.status}`)
  return res.json()
}

/** Every page of a list endpoint, up to `max` pages. */
async function all(path, accept, max = 50) {
  const items = []
  for (let page = 1; page <= max; page++) {
    const sep = path.includes('?') ? '&' : '?'
    const res = await get(`${path}${sep}per_page=100&page=${page}`, accept)
    // An empty repository answers 409 to the commit list.
    if (res.status === 409) return { items, complete: true }
    if (!res.ok) throw new Error(`${path}: ${res.status}`)
    const batch = await res.json()
    items.push(...batch)
    if (batch.length < 100) return { items, complete: true }
  }
  return { items, complete: false }
}

/** Commits on the branch, from the last page number GitHub links to with one per page. */
async function commitTotal(repo, branch) {
  const res = await get(`/repos/${config.username}/${repo}/commits?sha=${encodeURIComponent(branch)}&per_page=1`)
  if (res.status === 409) return 0
  if (!res.ok) throw new Error(`commits: ${res.status}`)
  const last = /[?&]page=(\d+)>;\s*rel="last"/.exec(res.headers.get('link') ?? '')
  if (last) return Number(last[1])
  return (await res.json()).length
}

/**
 * A list GitHub may refuse: the workflow's token is only for this repository,
 * and GitHub answers 403 to it for the stargazers of every other one. The
 * rebuild then goes without that number instead of failing as a whole; a
 * token with read access to all repositories (HISTORY_TOKEN) gets it back.
 */
async function optional(path, accept, pick) {
  try {
    return (await all(path, accept)).items.map(pick).filter(Boolean)
  } catch (error) {
    if (!/: 40[13]$/.test(error.message)) throw error
    console.warn(`  ${error.message} — rebuilt without it`)
    return null
  }
}

async function rebuild(repo, info, total) {
  const base = `/repos/${config.username}/${repo}`
  const stars = await optional(`${base}/stargazers`, 'application/vnd.github.star+json', (s) => s.starred_at)
  const forks = await optional(`${base}/forks?sort=oldest`, undefined, (f) => f.created_at)
  const commits = await all(`${base}/commits?sha=${encodeURIComponent(info.default_branch)}`, undefined, MAX_COMMIT_PAGES)
  return rebuildPast({
    created: info.created_at,
    stars,
    forks,
    commits: commits.items.map((c) => c.commit?.committer?.date ?? c.commit?.author?.date).filter(Boolean),
    commitTotal: total,
  })
}

async function record(repo, entry) {
  const info = await json(`/repos/${config.username}/${repo}`)
  const total = await commitTotal(repo, info.default_branch)
  let points = entry?.points ?? []
  let backfilled = entry?.backfilled
  if (!backfilled) {
    // Snapshots taken before the rebuild stay: they are newer than any rebuilt day.
    const past = await rebuild(repo, info, total)
    const first = points[0]?.date
    points = [...past.filter((p) => !first || p.date < first), ...points]
    backfilled = today
  }
  points = addSnapshot(points, {
    date: today,
    stars: info.stargazers_count,
    forks: info.forks_count,
    commits: total,
    watchers: info.subscribers_count,
    issues: info.open_issues_count,
  })
  return { backfilled, points }
}

async function main() {
  const stored = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { updatedAt: null, repos: {} }
  const repos = pageProjects().map((p) => p.name)
  let answered = 0
  // One at a time: the rebuilds page through lists and GitHub frowns on bursts.
  for (const repo of repos) {
    try {
      stored.repos[repo] = await record(repo, stored.repos[repo])
      answered += 1
    } catch (error) {
      console.warn(`  ${repo}: ${error.message}`)
    }
  }
  if (answered === 0) {
    console.warn('history: no repository answered — keeping the stored file')
    process.exitCode = 1
    return
  }
  // The day moves only with the numbers, so a quiet day leaves the file as
  // it is and the workflow commits nothing.
  const before = existsSync(file) ? readFileSync(file, 'utf8') : ''
  if (serializeHistory({ ...stored, updatedAt: JSON.parse(before || '{"updatedAt":null}').updatedAt }) === before) {
    console.log(`history: no number changed since the last snapshot`)
    return
  }
  stored.updatedAt = today
  writeFileSync(file, serializeHistory(stored))
  console.log(`history: ${answered} of ${repos.length} repositories recorded for ${today}`)
}

main().catch((error) => {
  console.warn(`history: skipped — ${error.message}`)
  process.exitCode = 1
})
