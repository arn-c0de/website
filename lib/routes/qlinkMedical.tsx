import type { Metadata } from 'next'
import QLinkMedicalPage from '@/components/QLinkMedicalPage'
import { SITE_URL } from '@/lib/basePath'
import type { Locale } from '@/lib/i18n'
import { localePath, pageAlternates } from '@/lib/localeRoutes'
import { hospitalFigure, medicalDescription } from '@/lib/qlinkMedical'
import { medicalCaptures } from '@/lib/qlinkMedicalCaptures'
import { MEDICAL_PATH, MEDICAL_TITLE } from '@/lib/qlinkMedicalLink'

export function qlinkMedicalMetadata(locale: Locale): Metadata {
  const title = 'QLink ' + MEDICAL_TITLE + ' — arn-c0de'
  const description = medicalDescription[locale]
  const url = SITE_URL + localePath(MEDICAL_PATH, locale)
  const images = [{
    url: SITE_URL + '/medical/hospital.webp',
    width: medicalCaptures.hospital.width,
    height: medicalCaptures.hospital.height,
    alt: hospitalFigure.alt[locale],
  }]

  return {
    title,
    description,
    alternates: pageAlternates(MEDICAL_PATH, locale),
    openGraph: { title, description, url, siteName: 'arn-c0de', type: 'website', images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

export function QLinkMedicalRoute({ locale }: { locale: Locale }) {
  return <QLinkMedicalPage locale={locale} />
}
