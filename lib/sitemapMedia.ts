import type { MetadataRoute } from 'next'
import type { Locale } from './i18n'
import { escapeXml } from './feed'
import { ageRestriction, pick } from './timeline'
import { youtubeId } from './video'
import type { TimelineEntry } from '@/timeline.config'

type SitemapVideo = NonNullable<MetadataRoute.Sitemap[number]['videos']>[number]

/** Google reads at most this much of a video's description. */
const DESCRIPTION_MAX = 2048

/**
 * The pictures and videos of a post's page, for the sitemap's image and
 * video entries. 18+ videos and their stills are left out entirely, as in
 * the feeds. Next writes these values into the XML as they are, so they are
 * escaped here. A video file without a poster has no thumbnail Google
 * accepts and is left out; a YouTube video falls back to YouTube's still.
 */
export function sitemapMedia(
  entry: TimelineEntry,
  locale: Locale,
  siteUrl: string,
): { images: string[]; videos: SitemapVideo[] } {
  const url = (path: string) => escapeXml(/^https?:/.test(path) ? path : `${siteUrl}${path}`)
  const description = escapeXml(
    (pick(entry.text, locale) || pick(entry.title, locale)).slice(0, DESCRIPTION_MAX),
  )
  const images: string[] = []
  const videos: SitemapVideo[] = []
  for (const m of [...(entry.media ?? []), ...(entry.images ?? [])]) {
    if ('src' in m) {
      images.push(url(m.src))
    } else if ('youtube' in m) {
      const id = youtubeId(m.youtube)
      if (!id || ageRestriction(m)) continue
      const thumbnail = m.poster ? url(m.poster) : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
      if (m.poster) images.push(thumbnail)
      videos.push({
        title: escapeXml(pick(m.title, locale)),
        thumbnail_loc: thumbnail,
        description,
        player_loc: `https://www.youtube-nocookie.com/embed/${id}`,
      })
    } else if (m.poster) {
      images.push(url(m.poster))
      videos.push({
        title: escapeXml(pick(m.title, locale)),
        thumbnail_loc: url(m.poster),
        description,
        content_loc: url(m.video),
      })
    }
  }
  return { images: [...new Set(images)], videos }
}
