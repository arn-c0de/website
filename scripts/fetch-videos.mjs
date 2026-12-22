/**
 * Pulls the latest uploads of the YouTube channel named in timeline.config.ts
 * into data/videos.json, with a short summary of each description and a local
 * copy of each thumbnail in public/timeline/youtube/.
 *
 *   node scripts/fetch-videos.mjs
 *
 * The deploy workflow runs this before every build. It uses the channel's
 * public Atom feed, so there is no API key to manage. It never fails the
 * build: when YouTube cannot be reached, whatever data/videos.json already
 * holds is used as it is. The history workflow runs it too and commits the
 * list, so that fallback is the last good list and not an empty one.
 *
 * Imports the TypeScript config and helpers directly — Node 22.18+ strips the
 * types itself.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { youtube } from '../timeline.config.ts'
import { channelIdFromPage, parseFeed, summarize } from '../lib/youtube-feed.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataFile = join(root, 'data', 'videos.json')
const thumbDir = join(root, 'public', 'timeline', 'youtube')

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; arn-c0de-site/1.0; +https://arn-c0de.de)',
  'Accept-Language': 'en',
  // Skips the EU consent interstitial that would otherwise replace the page.
  Cookie: 'CONSENT=YES+1; SOCS=CAI',
}

async function get(url, as = 'text') {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  return as === 'bytes' ? Buffer.from(await res.arrayBuffer()) : res.text()
}

function readExisting() {
  try {
    return JSON.parse(readFileSync(dataFile, 'utf8'))
  } catch {
    return { channelId: null, fetchedAt: null, videos: [] }
  }
}

async function resolveChannelId(existing) {
  if (youtube.channelId) return youtube.channelId
  const handle = youtube.handle.replace(/^@?/, '@')
  try {
    const id = channelIdFromPage(await get(`https://www.youtube.com/${handle}`))
    if (id) return id
  } catch (error) {
    console.warn(`  could not open ${handle}: ${error.message}`)
  }
  return existing.channelId
}

/**
 * The largest thumbnail YouTube has for the video; not every size exists.
 * WebP first — about half the bytes of the JPEG — and the JPEG if YouTube
 * has no WebP for it.
 */
async function saveThumbnail(id) {
  for (const ext of ['webp', 'jpg']) {
    if (existsSync(join(thumbDir, `${id}.${ext}`))) return `/timeline/youtube/${id}.${ext}`
  }
  const sources = ['maxresdefault', 'sddefault', 'hqdefault'].flatMap((size) => [
    { url: `https://i.ytimg.com/vi_webp/${id}/${size}.webp`, ext: 'webp' },
    { url: `https://i.ytimg.com/vi/${id}/${size}.jpg`, ext: 'jpg' },
  ])
  for (const { url, ext } of sources) {
    try {
      const bytes = await get(url, 'bytes')
      // YouTube answers a missing size with a 120px grey placeholder.
      if (bytes.length < 2_000) continue
      writeFileSync(join(thumbDir, `${id}.${ext}`), bytes)
      return `/timeline/youtube/${id}.${ext}`
    } catch {
      /* try the next source */
    }
  }
  return null
}

async function main() {
  const existing = readExisting()
  const channelId = await resolveChannelId(existing)
  if (!channelId) {
    console.warn(`videos: no channel id for ${youtube.handle} — keeping ${existing.videos.length} stored video(s)`)
    return
  }

  let feed = []
  try {
    feed = parseFeed(await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`))
    // A consent or error page answers 200 without a single entry.
    if (feed.length === 0) console.warn('videos: the feed came back empty — keeping the stored videos')
  } catch (error) {
    console.warn(`videos: feed unavailable (${error.message}) — keeping ${existing.videos.length} stored video(s)`)
  }

  // The feed only holds the latest 15 uploads. What it has is taken fresh;
  // what it no longer lists stays as stored, so a post's page does not
  // vanish when newer videos push it out of the feed or YouTube is down.
  // (`hidden` in timeline.config.ts takes a deleted video off the site.)
  const byId = new Map(existing.videos.map((v) => [v.id, v]))
  for (const v of feed) {
    // The id names a thumbnail file.
    if (!/^[\w-]{11}$/.test(v.id)) continue
    byId.set(v.id, {
      id: v.id,
      title: v.title,
      // Minute precision: two uploads on one day still come out in order.
      date: v.published.slice(0, 16),
      summary: summarize(v.description),
      poster: null,
      short: v.short,
    })
  }

  // Thumbnails are not in the repository, so every run makes sure each one
  // is there — also for the stored videos of a fresh checkout.
  mkdirSync(thumbDir, { recursive: true })
  const videos = []
  for (const v of byId.values()) videos.push({ ...v, poster: await saveThumbnail(v.id) })
  videos.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1))

  // The time moves only with the list, so a run that found nothing new
  // leaves the file as it is and the history workflow commits nothing.
  const same = existing.channelId === channelId && JSON.stringify(existing.videos) === JSON.stringify(videos)
  if (same) {
    console.log(`videos: ${videos.length} from ${youtube.handle}, nothing new`)
    return
  }
  writeFileSync(
    dataFile,
    `${JSON.stringify({ channelId, fetchedAt: new Date().toISOString(), videos }, null, 2)}\n`,
  )
  console.log(`videos: ${videos.length} from ${youtube.handle} (${channelId}), ${feed.length} in the feed`)
}

main().catch((error) => {
  // Anything unexpected still must not take the deploy down with it.
  console.warn(`videos: skipped — ${error.message}`)
})
