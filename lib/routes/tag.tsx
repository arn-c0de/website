import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import TimelineTagPage from '@/components/TimelineTagPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import { snapshotProjects } from '@/lib/github'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { allTimelineEntries, tagPages, tagPath } from '@/lib/timeline'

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
    alternates: pageAlternates(path, locale),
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
  if (!tags().some((t) => t.tag === tag)) notFound()
  return <TimelineTagPage tag={tag} locale={locale} />
}
