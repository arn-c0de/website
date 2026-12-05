import type { Metadata } from 'next'
import { SITE_URL } from './basePath'
import { FEED_PATH } from './feed'
import type { Locale } from './i18n'
import { localePath } from './localePath'

export { counterpartPath, localePath } from './localePath'

/**
 * Canonical and hreflang for a page that exists in both languages, plus the
 * timeline feed in the page's language first. A page's `alternates` replaces
 * the layout's, so the feeds are repeated here. A page with a feed of its
 * own passes it as `extraFeeds`; it is listed first.
 */
export function pageAlternates(
  path: string,
  locale: Locale,
  extraFeeds: { url: string; title: string }[] = [],
): NonNullable<Metadata['alternates']> {
  const site = [
    { url: `${SITE_URL}${FEED_PATH.en}`, title: 'arn-c0de — timeline' },
    { url: `${SITE_URL}${FEED_PATH.de}`, title: 'arn-c0de — Zeitstrahl (Deutsch)' },
  ]
  return {
    canonical: `${SITE_URL}${localePath(path, locale)}`,
    languages: {
      en: `${SITE_URL}${path}`,
      de: `${SITE_URL}${localePath(path, 'de')}`,
      'x-default': `${SITE_URL}${path}`,
    },
    types: { 'application/atom+xml': [...extraFeeds, ...(locale === 'de' ? [site[1], site[0]] : site)] },
  }
}
