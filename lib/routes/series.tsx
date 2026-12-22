import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import TimelineSeriesPage from '@/components/TimelineSeriesPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import { seriesFeed } from '@/lib/feed'
import { snapshotProjects } from '@/lib/github'
import { seriesData } from '@/lib/pageData'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { allTimelineEntries, entryPath, pick, seriesPages, seriesPath } from '@/lib/timeline'

function all() {
  return seriesPages(allTimelineEntries(snapshotProjects()))
}

export function seriesParams() {
  return all().map(({ key }) => ({ key }))
}

/** A series' parts and its feed, or undefined for a key without a page. */
export function seriesFeedOf(key: string) {
  const found = all().find((s) => s.key === key)
  if (!found) return undefined
  return { ...found, feed: seriesFeed(key, { en: pick(found.title, 'en'), de: pick(found.title, 'de') }) }
}

const COPY: Record<Locale, (title: string, n: number) => { title: string; description: string }> = {
  en: (title, n) => ({
    title: `${title} — series on the arn-c0de timeline`,
    description: `${title}: all ${n} parts in order, from the first post to the latest.`,
  }),
  de: (title, n) => ({
    title: `${title} — Serie im arn-c0de-Zeitstrahl`,
    description: `${title}: alle ${n} Teile in Reihenfolge, vom ersten Beitrag bis zum neuesten.`,
  }),
}

export function seriesMetadata(key: string, locale: Locale): Metadata {
  const found = seriesFeedOf(key)
  if (!found) return {}
  const path = seriesPath(key)
  const { title, description } = COPY[locale](pick(found.title, locale), found.parts.length)
  return {
    title,
    description,
    alternates: pageAlternates(path, locale, [{ url: `${SITE_URL}${found.feed.path[locale]}`, title: found.feed.title[locale] }]),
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

export function SeriesRoute({ seriesKey, locale }: { seriesKey: string; locale: Locale }) {
  const found = seriesFeedOf(seriesKey)
  if (!found) notFound()
  const name = pick(found.title, locale)
  const { title, description } = COPY[locale](name, found.parts.length)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: locale,
    url: `${SITE_URL}${localePath(seriesPath(seriesKey), locale)}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: found.parts.length,
      itemListElement: found.parts.map((e, i) => ({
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
      <Breadcrumbs section="timeline" name={name} path={seriesPath(seriesKey)} locale={locale} />
      <TimelineSeriesPage seriesKey={seriesKey} data={seriesData(seriesKey)!} locale={locale} />
    </>
  )
}
