import type { MetadataRoute } from 'next'
import { QLINK_PATH } from '@/lib/qlinkPath'
import { SITE_URL } from '@/lib/basePath'
import { feedDate } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { localePath } from '@/lib/localePath'
import { PRIVATE_PROJECTS } from '@/lib/privateProjects'
import { pageProjects, projectSlug } from '@/lib/projectPages'
import { allTimelineEntries, entriesWithTag, entryHasPage, entryPath, latestEntries, seriesPages, seriesPath, tagPages, tagPath } from '@/lib/timeline'
import { MEDICAL_PATH } from '@/lib/qlinkMedicalLink'
import { NADIR_PATH, PACKS_PATH, QLIFE_PATH, SCP_PACK_PATH, ZONE_PATH } from '@/lib/qlinkArticle'
import { reviewPath, reviewYears } from '@/lib/review'
import { sitemapMedia } from '@/lib/sitemapMedia'
import type { TimelineEntry } from '@/timeline.config'

// Required for `output: 'export'` — the sitemap is generated once at build time.
export const dynamic = 'force-static'

type Page = {
  path: string
  lastModified?: string
  changeFrequency: 'weekly' | 'monthly'
  priority: number
  /** A post: its pictures and videos go into the sitemap with its page. */
  entry?: TimelineEntry
}

/**
 * Every prerendered page, in English and German, each listing the other as
 * its alternate. The tabs (?tab=…) are views of the overview and share its
 * canonical address, so they are not listed on their own. A post's page
 * also lists its pictures and videos (never an 18+ one), so image and video
 * search find them on the page they belong to.
 */
/** The newest post's day, which is when a page listing these posts last changed. */
function newest(posts: readonly TimelineEntry[]): string | undefined {
  return latestEntries(posts, 1)[0]?.date?.slice(0, 10)
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries = allTimelineEntries(snapshotProjects())
  const pages: Page[] = [
    { path: '/', changeFrequency: 'weekly', priority: 1 },
    { path: QLINK_PATH, lastModified: newest(entries.filter((e) => e.project === 'QLink-preview')), changeFrequency: 'weekly', priority: 0.9 },
    { path: MEDICAL_PATH, changeFrequency: 'monthly', priority: 0.8 },
    { path: NADIR_PATH, changeFrequency: 'weekly', priority: 0.8 },
    { path: QLIFE_PATH, changeFrequency: 'monthly', priority: 0.8 },
    { path: ZONE_PATH, changeFrequency: 'weekly', priority: 0.8 },
    { path: PACKS_PATH, changeFrequency: 'monthly', priority: 0.7 },
    { path: SCP_PACK_PATH, changeFrequency: 'monthly', priority: 0.7 },
    // Private projects with a page of their own (lib/privateProjects.ts):
    // a new one is listed, and so opened by the smoke test, without a line here.
    ...PRIVATE_PROJECTS.filter((p) => p.page).map((p): Page => ({ path: p.page!, changeFrequency: 'monthly', priority: 0.8 })),
    { path: '/privacy/', changeFrequency: 'monthly', priority: 0.3 },
    ...pageProjects()
      .filter((p) => `/projects/${projectSlug(p)}/` !== QLINK_PATH)
      .map(
      (p): Page => ({
        path: `/projects/${projectSlug(p)}/`,
        lastModified: p.pushed_at || undefined,
        changeFrequency: 'weekly',
        priority: 0.6,
      }),
    ),
    ...entries
      .filter(entryHasPage)
      .map((e): Page => ({ path: entryPath(e.id), lastModified: feedDate(e.date!), changeFrequency: 'monthly', priority: 0.5, entry: e })),
    ...tagPages(entries).map(
      ({ tag }): Page => ({
        path: tagPath(tag),
        lastModified: newest(entriesWithTag(entries, tag)),
        changeFrequency: 'weekly',
        priority: 0.4,
      }),
    ),
    ...seriesPages(entries).map(
      ({ key, parts }): Page => ({
        path: seriesPath(key),
        lastModified: newest(parts),
        changeFrequency: 'weekly',
        priority: 0.5,
      }),
    ),
    ...reviewYears(entries).map(
      (year): Page => ({
        path: reviewPath(year),
        lastModified: newest(entries.filter((e) => e.date?.startsWith(`${year}-`))),
        changeFrequency: 'weekly',
        priority: 0.4,
      }),
    ),
  ]

  return pages.flatMap(({ path, entry, ...rest }) => {
    const languages = { en: `${SITE_URL}${path}`, de: `${SITE_URL}${localePath(path, 'de')}` }
    return (['en', 'de'] as const).map((locale) => {
      const media = entry ? sitemapMedia(entry, locale, SITE_URL) : null
      return {
        url: languages[locale],
        ...rest,
        alternates: { languages },
        ...(media?.images.length && { images: media.images }),
        ...(media?.videos.length && { videos: media.videos }),
      }
    })
  })
}
