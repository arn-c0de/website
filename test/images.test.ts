import assert from 'node:assert/strict'
import { test } from 'node:test'
import { responsive, variantPath, type ImageVariants } from '../lib/images'

const variants: ImageVariants = {
  '/timeline/a.webp': { w: 1200, h: 675, v: [480, 800] },
  '/timeline/youtube/b.jpg': { w: 640, h: 360, v: [480] },
  '/timeline/small.webp': { w: 400, h: 300, v: [] },
}

test('a smaller copy sits under /timeline/w/<width>/ and is always WebP', () => {
  assert.equal(variantPath('/timeline/a.webp', 480), '/timeline/w/480/a.webp')
  assert.equal(variantPath('/timeline/youtube/b.jpg', 480), '/timeline/w/480/youtube/b.webp')
  // Pictures of other pages keep their own path, under x/.
  assert.equal(variantPath('/medical/hospital.webp', 800), '/timeline/w/800/x/medical/hospital.webp')
})

test('a picture with copies lists them smallest first, the original last', () => {
  const img = responsive('/timeline/a.webp', '100vw', variants)
  assert.equal(img.src, '/timeline/a.webp')
  assert.equal(img.srcSet, '/timeline/w/480/a.webp 480w, /timeline/w/800/a.webp 800w, /timeline/a.webp 1200w')
  assert.equal(img.sizes, '100vw')
})

test('a picture without copies is served as it is', () => {
  assert.deepEqual(responsive('/timeline/unknown.webp', '100vw', variants), { src: '/timeline/unknown.webp' })
  assert.deepEqual(responsive('/timeline/small.webp', '100vw', variants), { src: '/timeline/small.webp' })
})


test('remote capture URLs keep their origin and content version', () => {
  const src = 'https://raw.githubusercontent.com/arn-c0de/QLink-preview/main/media/world-maps/hospital.webp?v=abc'
  assert.deepEqual(responsive(src, '50vw'), { src })
})
