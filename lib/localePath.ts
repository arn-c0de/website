import type { Locale } from './i18n'

/**
 * English lives at the root, German under /de/: every page is prerendered
 * in both, so search engines see each language at an address of its own.
 * Paths here are site-relative and without the base path.
 */
export function localePath(path: string, locale: Locale): string {
  if (locale !== 'de') return path
  return path === '/' ? '/de/' : `/de${path}`
}

/** A path in either language, as the given locale's version of it. */
export function counterpartPath(path: string, target: Locale): string {
  const bare = path === '/de' || path === '/de/' ? '/' : path.startsWith('/de/') ? path.slice(3) : path
  return localePath(bare, target)
}

const OWN_ORIGINS = ['https://arn-c0de.de', 'https://www.arn-c0de.de']

/**
 * A configured link as it should be rendered. Links to this site itself
 * (written as `https://arn-c0de.de/qlink/#contribute` in the config files, so
 * they also work when copied elsewhere) stay in the visitor's language and
 * tab; everything else is external and opens in a new tab.
 */
export function siteLink(
  url: string,
  locale: Locale,
  withBase: (path: string) => string = (p) => p,
): { href: string; external: boolean } {
  const own = OWN_ORIGINS.find((o) => url === o || url.startsWith(`${o}/`))
  if (!own) return { href: url, external: !url.startsWith('/') && !url.startsWith('#') }
  const rest = url.slice(own.length) || '/'
  const cut = rest.search(/[?#]/)
  const path = cut === -1 ? rest : rest.slice(0, cut)
  const tail = cut === -1 ? '' : rest.slice(cut)
  return { href: withBase(counterpartPath(path || '/', locale)) + tail, external: false }
}
