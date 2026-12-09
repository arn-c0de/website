import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import QLinkPage from '@/components/QLinkPage'
import { OG_IMAGE, SITE_URL } from '@/lib/basePath'
import { QLINK_FEED } from '@/lib/feed'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'

const DESCRIPTION: Record<Locale, string> = {
  en: 'QLink is a Rust sandbox engine for Linux with a playable Hospital scene and experimental wired PCVR for Quest 3. Explore the shared-world vision and devlog. Release: TBA.',
  de: 'QLink ist eine Sandbox-Engine in Rust für Linux mit spielbarer Krankenstation und experimentellem USB-PCVR für Quest 3. Mit Weltvision und Devlog. Release: TBA.',
}

export function qlinkMetadata(locale: Locale): Metadata {
  const url = `${SITE_URL}${localePath('/qlink/', locale)}`
  const description = DESCRIPTION[locale]
  // The project card from scripts/generate-og.mjs, else the site's.
  const image = existsSync(join(process.cwd(), 'public', 'og', 'qlink.png'))
    ? { ...OG_IMAGE, url: `${SITE_URL}/og/qlink.png`, alt: 'QLink — arn-c0de' }
    : OG_IMAGE
  return {
    title: 'QLink — arn-c0de',
    description,
    alternates: pageAlternates('/qlink/', locale, [
      { url: `${SITE_URL}${QLINK_FEED.path[locale]}`, title: QLINK_FEED.title[locale] },
    ]),
    openGraph: { title: 'QLink — arn-c0de', description, url, siteName: 'arn-c0de', type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title: 'QLink — arn-c0de', description, images: [image] },
  }
}

export function QLinkRoute({ locale }: { locale: Locale }) {
  return <QLinkPage locale={locale} />
}
