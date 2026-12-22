/**
 * The deploy's smoke test on this machine, with the parts that only exist
 * after the deploy's fetches filled in.
 *
 *   npm run smoke
 *
 * Some of the site shows only with data the deploy fetches from GitHub: the
 * commit heatmap and the stack tab's commit chart stay hidden while
 * data/commit-activity.json is empty, so a fault in them passed every local
 * run and failed the deploy. This fills the empty file with a made-up year,
 * builds, runs scripts/smoke.mjs and puts the file back, whatever happens.
 * A file that already holds fetched data is left as it is.
 *
 * The sample is never committed and never deployed: it lives only for the
 * length of this run.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const file = join(root, 'data', 'commit-activity.json')
const original = readFileSync(file, 'utf8')

/** 52 weeks up to this week with a repeating, uneven pattern — quiet days, busy days, one burst. */
function sampleActivity(today = new Date()) {
  const sunday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - today.getUTCDay()))
  const pattern = [0, 3, 0, 7, 1, 12, 0, 0, 2, 5, 0, 1, 9, 0]
  const weeks = Array.from({ length: 52 }, (_, i) => {
    const start = new Date(sunday.getTime() - (51 - i) * 7 * 86_400_000)
    const days = Array.from({ length: 7 }, (_, d) => (i === 40 && d === 3 ? 31 : pattern[(i * 5 + d * 3) % pattern.length]))
    return { week: start.toISOString().slice(0, 10), commits: days.reduce((a, b) => a + b, 0), days }
  })
  return { fetchedAt: null, repos: 0, sample: true, weeks }
}

const run = (command, args, env = {}) =>
  spawnSync(command, args, { cwd: root, stdio: 'inherit', env: { ...process.env, ...env } }).status ?? 1

// `finally` does not run when the run is interrupted, and the sample must
// never stay behind in a tracked file.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    writeFileSync(file, original)
    process.exit(130)
  })
}

let status = 1
try {
  if (JSON.parse(original).weeks.length === 0) {
    writeFileSync(file, `${JSON.stringify(sampleActivity())}\n`)
    console.log('smoke: data/commit-activity.json is empty — using a sample year for this run')
  }
  status = run('npx', ['next', 'build'], { PAGES_BASE_PATH: '' }) || run('node', ['scripts/smoke.mjs'])
} finally {
  writeFileSync(file, original)
}
process.exit(status)
