import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sitemapMedia } from '../lib/sitemapMedia.ts'
import type { TimelineEntry } from '../timeline.config.ts'

const SITE = 'https://example.org'
const base: TimelineEntry = { id: 'x', status: 'done', date: '2026-05-01', title: { en: 'Rain & fog', de: 'Regen & Nebel' } } as TimelineEntry

test('sitemap media: pictures, posters and videos, absolute and escaped', () => {
  const media = sitemapMedia(
    {
      ...base,
      text: { en: 'Clouds <move>', de: 'Wolken ziehen' },
      media: [
        { src: '/timeline/a.webp', alt: 'A picture of the sky' },
        { video: '/timeline/b.webm', title: 'B & C', poster: '/timeline/b.webp' },
        { video: '/timeline/no-poster.webm', title: 'No poster' },
        { youtube: 'dQw4w9WgXcQ', title: { en: 'Clip', de: 'Clip' } },
      ],
    },
    'en',
    SITE,
  )
  assert.deepEqual(media.images, [`${SITE}/timeline/a.webp`, `${SITE}/timeline/b.webp`])
  assert.equal(media.videos.length, 2)
  assert.deepEqual(media.videos[0], {
    title: 'B &amp; C',
    thumbnail_loc: `${SITE}/timeline/b.webp`,
    description: 'Clouds &lt;move&gt;',
    content_loc: `${SITE}/timeline/b.webm`,
  })
  assert.equal(media.videos[1].thumbnail_loc, 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg')
  assert.equal(media.videos[1].player_loc, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
})

test('sitemap media: an 18+ video and its still are left out', () => {
  const media = sitemapMedia(
    { ...base, media: [{ youtube: 'dQw4w9WgXcQ', title: 'Gore', poster: '/timeline/g.webp', ageRestricted: true }] },
    'de',
    SITE,
  )
  assert.deepEqual(media, { images: [], videos: [] })
})

test('sitemap media: the description falls back to the title in the locale', () => {
  const media = sitemapMedia({ ...base, media: [{ youtube: 'dQw4w9WgXcQ', title: 'Clip' }] }, 'de', SITE)
  assert.equal(media.videos[0].description, 'Regen &amp; Nebel')
})
