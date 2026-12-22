import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TimelineTagPage from '@/components/TimelineTagPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import Breadcrumbs from '@/components/Breadcrumbs'
import { snapshotProjects } from '@/lib/github'
import { tagData } from '@/lib/pageData'
import { tagFeed } from '@/lib/feed'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { allTimelineEntries, entriesWithTag, entryPath, pick, tagPages, tagPath } from '@/lib/timeline'

function tags() {
  return tagPages(allTimelineEntries(snapshotProjects()))
}

export function tagParams() {
  return tags().map(({ tag }) => ({ tag }))
}

const COPY: Record<Locale, (tag: string, n: number) => { title: string; description: string }> = {
  en: (tag, n) => ({
    title: `#${tag} — arn-c0de timeline`,
    description: `${n} posts tagged ${tag} from the arn-c0de timeline: progress, releases and videos.`,
  }),
  de: (tag, n) => ({
    title: `#${tag} — arn-c0de Zeitstrahl`,
    description: `${n} Beiträge mit dem Schlagwort ${tag} aus dem arn-c0de-Zeitstrahl: Fortschritt, Releases und Videos.`,
  }),
}

export function tagMetadata(tag: string, locale: Locale): Metadata {
  const found = tags().find((t) => t.tag === tag)
  if (!found) return {}
  const path = tagPath(tag)
  const { title, description } = COPY[locale](tag, found.count)
  return {
    title,
    description,
    alternates: pageAlternates(path, locale, [
      { url: `${SITE_URL}${tagFeed(tag).path[locale]}`, title: tagFeed(tag).title[locale] },
    ]),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${localePath(path, locale)}`,
      siteName: 'arn-c0de',
      type: 'website',
      locale: locale === 'de' ? 'de_DE' : 'en_GB',
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE] },
  }
}

export function TagRoute({ tag, locale }: { tag: string; locale: Locale }) {
  const found = tags().find((t) => t.tag === tag)
  if (!found) notFound()
  const posts = entriesWithTag(allTimelineEntries(snapshotProjects()), tag)
  const { title, description } = COPY[locale](tag, found.count)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: locale,
    url: `${SITE_URL}${localePath(tagPath(tag), locale)}`,
    about: tag,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: posts.length,
      itemListElement: posts.map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}${localePath(entryPath(e.id), locale)}`,
        name: pick(e.title, locale),
      })),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Breadcrumbs section="timeline" name={`#${tag}`} path={tagPath(tag)} locale={locale} />
      <TimelineTagPage tag={tag} data={tagData(tag)} locale={locale} />
    </>
  )
}
