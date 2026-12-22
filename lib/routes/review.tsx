import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import YearReviewPage from '@/components/YearReviewPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import Breadcrumbs from '@/components/Breadcrumbs'
import { commitWeeks } from '@/lib/commits'
import { snapshotProjects } from '@/lib/github'
import { reviewData } from '@/lib/pageData'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { reviewPath, reviewYears, yearReview } from '@/lib/review'
import { allTimelineEntries, entryPath, pick } from '@/lib/timeline'

function entries() {
  return allTimelineEntries(snapshotProjects())
}

export function reviewParams() {
  return reviewYears(entries()).map((year) => ({ year }))
}

const COPY: Record<Locale, (year: string, posts: number, projects: number) => { title: string; description: string }> = {
  en: (year, posts, projects) => ({
    title: `${year} in review — arn-c0de`,
    description: `What happened in ${year}: ${posts} posts on ${projects} projects, month by month, with the projects and topics the year was about.`,
  }),
  de: (year, posts, projects) => ({
    title: `Rückblick ${year} — arn-c0de`,
    description: `Was ${year} passiert ist: ${posts} Beiträge zu ${projects} Projekten, Monat für Monat, mit den Projekten und Themen des Jahres.`,
  }),
}

/** The year's own card from scripts/generate-og.mjs when the deploy has drawn it, else the site's. */
function reviewImage(year: string, locale: Locale, alt: string) {
  const file = `review-${year}.${locale}.jpg`
  return existsSync(join(process.cwd(), 'public', 'og', 'posts', file))
    ? { ...OG_IMAGE, url: `${SITE_URL}/og/posts/${file}`, type: 'image/jpeg', alt }
    : OG_IMAGE
}

function copy(year: string, locale: Locale) {
  const review = yearReview(entries(), snapshotProjects(), commitWeeks(), year)
  return { review, ...COPY[locale](year, review.posts.length, review.projects.length) }
}

export function reviewMetadata(year: string, locale: Locale): Metadata {
  if (!reviewYears(entries()).includes(year)) return {}
  const path = reviewPath(year)
  const { title, description } = copy(year, locale)
  const image = reviewImage(year, locale, title)
  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${localePath(path, locale)}`,
      siteName: 'arn-c0de',
      type: 'website',
      locale: locale === 'de' ? 'de_DE' : 'en_GB',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export function ReviewRoute({ year, locale }: { year: string; locale: Locale }) {
  if (!reviewYears(entries()).includes(year)) notFound()
  const { review, title, description } = copy(year, locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: locale,
    url: `${SITE_URL}${localePath(reviewPath(year), locale)}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: review.posts.length,
      itemListElement: review.posts.map((e, i) => ({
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
      <Breadcrumbs section="timeline" name={year} path={reviewPath(year)} locale={locale} />
      <YearReviewPage year={year} review={reviewData(year, commitWeeks())} locale={locale} />
    </>
  )
}
