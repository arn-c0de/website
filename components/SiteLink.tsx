'use client'

import { asset } from '@/lib/basePath'
import { useI18n } from '@/lib/i18n'
import { siteLink } from '@/lib/localePath'

/**
 * A link from the config files. Links to this site stay in the visitor's
 * language and tab; external ones open in a new tab.
 */
export default function SiteLink({
  url,
  className,
  children,
}: {
  url: string
  className?: string
  children: React.ReactNode
}) {
  const { locale } = useI18n()
  const { href, external } = siteLink(url, locale, asset)
  return external ? (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  )
}
