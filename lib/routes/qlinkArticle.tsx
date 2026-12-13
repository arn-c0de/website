import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/basePath'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import type { Article } from '@/lib/qlinkArticle'

export function articleMetadata(article: Article, locale: Locale): Metadata {
  const title = `QLink ${article.title} — arn-c0de`
  const description = article.description[locale]
  const url = SITE_URL + localePath(article.path, locale)
  const { src, width, height, alt } = article.hero
  // Link previews do not draw SVG; a page led by a plot uses the QLink card.
  const images = src.endsWith('.svg')
    ? [{ url: `${SITE_URL}/og/qlink.png`, alt: 'QLink — arn-c0de' }]
    : [{ url: SITE_URL + src, width, height, alt: alt[locale] }]

  return {
    title,
    description,
    alternates: pageAlternates(article.path, locale),
    openGraph: { title, description, url, siteName: 'arn-c0de', type: 'website', images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
