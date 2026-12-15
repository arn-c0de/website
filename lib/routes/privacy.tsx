import type { Metadata } from 'next'
import PrivacyPage from '@/components/PrivacyPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'

const TITLE: Record<Locale, string> = { en: 'Privacy — arn-c0de', de: 'Datenschutz — arn-c0de' }
const DESCRIPTION: Record<Locale, string> = {
  en: 'Privacy policy of arn-c0de.de: no cookies, no analytics, no tracking, and what the social accounts and the Pinterest tool do with data.',
  de: 'Datenschutzerklärung von arn-c0de.de: keine Cookies, keine Analyse, kein Tracking, und was die Social-Konten und das Pinterest-Werkzeug mit Daten tun.',
}

export function privacyMetadata(locale: Locale): Metadata {
  const url = `${SITE_URL}${localePath('/privacy/', locale)}`
  return {
    title: TITLE[locale],
    description: DESCRIPTION[locale],
    alternates: pageAlternates('/privacy/', locale),
    openGraph: { title: TITLE[locale], description: DESCRIPTION[locale], url, siteName: 'arn-c0de', type: 'website', images: [OG_IMAGE] },
  }
}

export function PrivacyRoute({ locale }: { locale: Locale }) {
  return <PrivacyPage locale={locale} />
}
