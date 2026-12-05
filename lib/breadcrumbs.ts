import { SITE_URL } from './basePath'
import type { Locale } from './i18n'
import { localePath } from './localePath'

const HOME = 'arn-c0de'
const SECTION = {
  timeline: { en: 'Timeline', de: 'Zeitstrahl' },
  projects: { en: 'Projects', de: 'Projekte' },
} as const

/**
 * Where a page sits, as schema.org BreadcrumbList: overview, the tab it
 * belongs to, the page. Search results then show that path instead of the
 * bare address. The tabs are views of the overview (?tab=…), which is where
 * the middle step leads.
 */
export function breadcrumbJsonLd(section: keyof typeof SECTION, page: { name: string; path: string }, locale: Locale) {
  const home = `${SITE_URL}${localePath('/', locale)}`
  const steps = [
    { name: HOME, item: home },
    { name: SECTION[section][locale], item: `${home}?tab=${section}` },
    { name: page.name, item: `${SITE_URL}${localePath(page.path, locale)}` },
  ]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((step, i) => ({ '@type': 'ListItem', position: i + 1, ...step })),
  }
}

export type BreadcrumbSection = keyof typeof SECTION
