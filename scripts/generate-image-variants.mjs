/**
 * Writes smaller copies of the timeline pictures, so a phone or a card does
 * not download the 1200 px original for a 300 px slot.
 *
 *   node scripts/generate-image-variants.mjs
 *
 * For every picture under public/timeline/ it writes a WebP per width in
 * WIDTHS to public/timeline/w/<width>/… (only widths clearly below the
 * original's) and lists them in data/image-variants.json, which is what
 * the pictures of the QLink pages (public/medical/, public/qlink/) get
 * copies too, under public/timeline/w/<width>/x/<their path>, so the one
 * ignored folder holds everything generated. That list is what
 * `lib/images.ts` turns into `srcset`. A tiny blurred stand-in per picture,
 * for its frame while it loads, goes to public/timeline/w/placeholders.json. Neither the copies nor a filled list
 * are committed: the deploy runs this after the channel's thumbnails are
 * fetched and before the build. Without a run the list is empty and every
 * picture is served as it is, so nothing depends on it.
 *
 * sharp comes in as a Next dependency; nothing extra needs installing.
 */
import sharp from 'sharp'
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'public', 'timeline')
const outDir = join(srcDir, 'w')
/** Pictures outside the timeline that get smaller copies as well (no stand-ins). */
const EXTRA = ['medical', 'qlink']

/** 480 for cards and thumbnails, 800 for a full-width picture on a phone. */
const WIDTHS = [480, 800]
/** Width of the blurred stand-in shown while a picture loads. */
const PLACEHOLDER_WIDTH = 16
/** A copy barely smaller than the original saves nothing worth a file. */
const MIN_GAIN = 1.2

function pictures(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const path = join(dir, item.name)
    if (item.isDirectory()) return path === outDir ? [] : pictures(path)
    return /\.(webp|jpe?g|png)$/i.test(item.name) ? [path] : []
  })
}

const manifest = {}
const placeholders = {}
const wanted = new Set()
let written = 0

const sources = [
  ...pictures(srcDir).map((file) => ({ file, extra: false })),
  ...EXTRA.filter((dir) => existsSync(join(root, 'public', dir))).flatMap((dir) =>
    pictures(join(root, 'public', dir)).map((file) => ({ file, extra: true })),
  ),
].sort((a, b) => (a.file < b.file ? -1 : 1))

for (const { file, extra } of sources) {
  // Timeline pictures keep their path under w/<width>/; the others sit under w/<width>/x/.
  const rel = (extra ? `x/${relative(join(root, 'public'), file)}` : relative(srcDir, file)).split('\\').join('/')
  const src = extra ? `/${rel.slice(2)}` : `/timeline/${rel}`
  const { width, height } = await sharp(file).metadata()
  if (!width || !height) continue
  const widths = WIDTHS.filter((w) => width >= w * MIN_GAIN)
  for (const w of widths) {
    const target = join(outDir, String(w), rel.replace(/\.[^.]+$/, '.webp'))
    wanted.add(target)
    // Skipped when the copy is newer than its source, so a second run is quick.
    if (existsSync(target) && statSync(target).mtimeMs >= statSync(file).mtimeMs) continue
    mkdirSync(dirname(target), { recursive: true })
    await sharp(file).resize({ width: w }).webp({ quality: 78, effort: 5 }).toFile(target)
    written++
  }
  // A 16 px copy, about 90 bytes, shown stretched (and so blurred) in the
  // picture's frame until the picture itself has loaded. Only for pictures
  // a post shows (the channel's thumbnails are video stills), and kept in a
  // file of their own, fetched when the first picture is drawn, so they do
  // not weigh on every page's script. `p: 1` says a picture has one.
  const entry = { w: width, h: height, v: widths }
  if (!extra && !rel.startsWith('youtube/')) {
    const tiny = await sharp(file).resize({ width: PLACEHOLDER_WIDTH }).webp({ quality: 40 }).toBuffer()
    placeholders[src] = `data:image/webp;base64,${tiny.toString('base64')}`
    entry.p = 1
  }
  manifest[src] = entry
}

// A removed or renamed source takes its copies with it.
function prune(dir) {
  if (!existsSync(dir)) return
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, item.name)
    if (item.isDirectory()) prune(path)
    else if (!wanted.has(path)) rmSync(path)
  }
}
prune(outDir)

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'placeholders.json'), JSON.stringify(placeholders))
writeFileSync(join(root, 'data', 'image-variants.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`${Object.keys(manifest).length} picture(s) listed, ${written} file(s) written`)
