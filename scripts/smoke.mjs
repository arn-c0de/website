/**
 * Opens every page of the built site in a real browser and fails when one is
 * broken, so a bad push stops at the deploy instead of reaching the site.
 *
 *   node scripts/smoke.mjs            # after `npm run build` with PAGES_BASE_PATH=""
 *
 * Checks, per page, on a desktop and a phone viewport:
 *   - no uncaught script error and no console error (hydration mismatches
 *     land there), apart from failed requests to other hosts;
 *   - nothing from this site answers 4xx/5xx;
 *   - nothing sticks out past the viewport edge (cut off on a phone);
 *   - no accessibility violation axe-core finds (WCAG 2.1 A/AA and best
 *     practice), outside readmes, whose markup comes from GitHub;
 *   - the first load (desktop, before scrolling) stays within BUDGET, so a
 *     heavy dependency or a huge picture fails here instead of going live.
 * And once for the whole site: every internal link points at a page that
 * exists.
 *
 * Serves out/ itself, the way GitHub Pages does (index.html per directory,
 * 404.html for anything missing). Uses the Chromium named in CHROMIUM_PATH,
 * else the Chrome that GitHub's Ubuntu runners ship with.
 */
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = join(fileURLToPath(new URL('..', import.meta.url)), 'out')
const AXE = readFileSync(join(root, '..', 'node_modules', 'axe-core', 'axe.min.js'), 'utf8')
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}

/** The file GitHub Pages would answer `pathname` with, or null for a 404. */
function resolveFile(pathname) {
  const path = normalize(join(root, decodeURIComponent(pathname)))
  if (!path.startsWith(root)) return null
  for (const candidate of [path, join(path, 'index.html'), `${path}.html`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return null
}

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x')
  const file = resolveFile(pathname)
  if (!file) {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] })
    res.end(existsSync(join(root, '404.html')) ? readFileSync(join(root, '404.html')) : 'not found')
    return
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const origin = `http://127.0.0.1:${server.address().port}`

const TABS = ['', '?tab=projects', '?tab=timeline', '?tab=stack', '?tab=about', '?tab=contact']
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8')
const pages = [
  ...TABS.map((q) => `/${q}`),
  // Every prerendered page the sitemap lists beyond the tabs.
  ...[...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<?]+)<\/loc>/g)].map((m) => m[1]),
]

/**
 * Bytes per kind on a page's first load, uncompressed (GitHub Pages gzips on
 * top). Set with headroom over the state of October 2026: about 570 KB of
 * script, 120 KB of CSS, 100 KB of fonts and a 70 KB start page. Raise one
 * on purpose, with the reason in the commit, never to make a red run green.
 */
const BUDGET = {
  script: 750_000,
  stylesheet: 160_000,
  font: 200_000,
  image: 1_500_000,
  // Project pages carry their readme and repo files twice (markup and the
  // data React hydrates from); Crawllama's long readme is the largest.
  document: 300_000,
}

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
]

const failures = []
const links = new Set()

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' },
)

/** One page in one viewport: every check from the header, findings into `failures`. */
async function check(context, viewport, path) {
  const page = await context.newPage()
  const where = `${viewport.name} ${path}`
  page.on('pageerror', (error) => failures.push(`${where}: script error: ${error.message}`))
  page.on('console', (message) => {
    // A request that failed shows up twice: as a response below, and as
    // this console line. Other hosts (the GitHub API's rate limit) are
    // not this site's fault, and the response check covers our own.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
      failures.push(`${where}: console error: ${message.text().slice(0, 300)}`)
    }
  })
  const loaded = []
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      failures.push(`${where}: ${response.status()} for ${response.url().slice(origin.length)}`)
    }
    if (response.url().startsWith(origin) && response.status() < 300) {
      const type = response.request().resourceType()
      loaded.push(response.body().then((b) => [type, b.length], () => [type, 0]))
    }
  })

  await page.goto(origin + path, { waitUntil: 'networkidle' })
  if (viewport.name === 'desktop') {
    const bytes = {}
    for (const [type, size] of await Promise.all(loaded)) bytes[type] = (bytes[type] ?? 0) + size
    for (const [type, max] of Object.entries(BUDGET)) {
      if ((bytes[type] ?? 0) > max) {
        failures.push(`${where}: ${type} ${Math.round(bytes[type] / 1000)} KB over the ${max / 1000} KB budget`)
      }
    }
  }
  // Scroll through once so reveal-on-scroll content and lazy parts mount.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 30))
    }
  })

  // The page clips sideways overflow, so measure elements, not the page:
  // anything poking past the viewport edge that no scrolling or clipping
  // container of its own catches would be cut off.
  const sticking = await page.evaluate(() => {
    const out = []
    const caught = (el) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) return true
      }
      return false
    }
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.right <= window.innerWidth + 1 && r.left >= -1) continue
      const style = getComputedStyle(el)
      if (style.position === 'fixed' || style.visibility === 'hidden') continue
      if (caught(el)) continue
      out.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`)
    }
    return out
  })
  if (sticking.length) failures.push(`${where}: sticks out of the viewport: ${sticking.slice(0, 3).join(', ')}`)

  await page.waitForTimeout(300)
  // Run inside the page through the devtools protocol, so the page's
  // CSP does not apply to it.
  await page.evaluate(AXE)
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(
      { exclude: [['.readme']] },
      { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
    )
    return result.violations.map((v) => `${v.impact} ${v.id} (${v.nodes[0]?.target.join(' ')}): ${v.help}`)
  })
  for (const v of violations) failures.push(`${where}: a11y ${v}`)

  for (const href of await page.$$eval('a[href]', (as) => as.map((a) => a.href))) {
    if (href.startsWith(origin)) links.add(href.split('#')[0])
  }
  await page.close()
}

/**
 * Pages are checked several at a time: each waits on the network and on
 * timers far longer than it computes, so one after the other the run grew
 * past twelve minutes. SMOKE_WORKERS sets how many; the checks themselves
 * count bytes and elements, not time, so they do not depend on it.
 */
const WORKERS = Math.max(1, Number(process.env.SMOKE_WORKERS) || 4)

try {
  for (const viewport of VIEWPORTS) {
    // Reduced motion: no element is caught half-way through fading in,
    // which would read as low contrast.
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
    const queue = [...new Set(pages)]
    await Promise.all(
      Array.from({ length: WORKERS }, async () => {
        for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
          try {
            await check(context, viewport, path)
          } catch (error) {
            failures.push(`${viewport.name} ${path}: could not be checked: ${String(error.message).split('\n')[0]}`)
          }
        }
      }),
    )
    await context.close()
  }

  for (const href of links) {
    const { pathname } = new URL(href)
    if (!resolveFile(pathname)) failures.push(`broken link: ${pathname}`)
  }
} finally {
  await browser.close()
  server.close()
}

const checked = new Set(pages).size * VIEWPORTS.length
if (failures.length) {
  console.error(`smoke: ${failures.length} problem(s) across ${checked} page views\n`)
  // Sorted, since pages finish in no fixed order.
  for (const failure of [...new Set(failures)].sort()) console.error(`  ${failure}`)
  process.exit(1)
}
console.log(`smoke: ${checked} page views and ${links.size} internal links fine`)
