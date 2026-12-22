import type { TimelineEntry } from '@/timeline.config'
import type { Locale } from './i18n'
import { localePath } from './localePath'
import { entryPath, entryVisual, paragraphs, pick } from './timelineEntry'

/**
 * The timeline as an Atom feed, so the "what is new" half of it can be
 * followed from a feed reader. Only dated entries that are done or in
 * progress go in — a plan is not news yet — and the feed's own `updated` is
 * the newest entry's date rather than the build time, so a rebuild with
 * nothing new does not look like an update to every reader.
 */

const TITLE: Record<Locale, string> = {
  en: 'arn-c0de — timeline',
  de: 'arn-c0de — Zeitstrahl',
}
const SUBTITLE: Record<Locale, string> = {
  en: 'What is in progress and what got done across the arn-c0de projects.',
  de: 'Woran gearbeitet wird und was fertig ist, quer durch die arn-c0de-Projekte.',
}
const STATUS: Record<Locale, Record<'now' | 'done', string>> = {
  en: { now: 'In progress', done: 'Done' },
  de: { now: 'In Arbeit', done: 'Fertig' },
}

/** Feed path per language, relative to the site root. */
export const FEED_PATH: Record<Locale, string> = { en: '/feed.xml', de: '/feed.de.xml' }

/** A feed of its own for one project, at its page's address. */
export interface FeedSpec {
  title: Record<Locale, string>
  subtitle: Record<Locale, string>
  /** Feed path per language, relative to the site root. */
  path: Record<Locale, string>
  /** The page the feed follows, relative to the site root (English). */
  page: string
  /** Only entries of this repository go in; empty when the caller picks the entries. */
  project: string
}

/** One tag's posts, at its page's address: /timeline/tag/<tag>/feed.xml. */
export function tagFeed(tag: string): FeedSpec {
  return {
    title: { en: `arn-c0de — #${tag}`, de: `arn-c0de — #${tag}` },
    subtitle: {
      en: `Posts tagged ${tag} from the arn-c0de timeline.`,
      de: `Beiträge mit dem Schlagwort ${tag} aus dem arn-c0de-Zeitstrahl.`,
    },
    path: { en: `/timeline/tag/${tag}/feed.xml`, de: `/de/timeline/tag/${tag}/feed.xml` },
    page: `/timeline/tag/${tag}/`,
    project: '',
  }
}

/** One series' posts, at its page's address: /timeline/series/<key>/feed.xml. */
export function seriesFeed(key: string, title: Record<Locale, string>): FeedSpec {
  return {
    title: { en: `arn-c0de — ${title.en}`, de: `arn-c0de — ${title.de}` },
    subtitle: {
      en: `Every part of the series "${title.en}" from the arn-c0de timeline.`,
      de: `Alle Teile der Serie „${title.de}“ aus dem arn-c0de-Zeitstrahl.`,
    },
    path: { en: `/timeline/series/${key}/feed.xml`, de: `/de/timeline/series/${key}/feed.xml` },
    page: `/timeline/series/${key}/`,
    project: '',
  }
}

/** QLink only: for those who follow the engine and nothing else. */
export const QLINK_FEED: FeedSpec = {
  title: { en: 'QLink — devlog', de: 'QLink — Entwicklungstagebuch' },
  subtitle: {
    en: 'Progress, videos and releases of QLink, the Rust engine for Linux and Quest 3.',
    de: 'Fortschritt, Videos und Releases von QLink, der Rust-Engine für Linux und Quest 3.',
  },
  path: { en: '/qlink/feed.xml', de: '/de/qlink/feed.xml' },
  page: '/projects/qlink/',
  project: 'QLink-preview',
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** 'YYYY-MM' or 'YYYY-MM-DD' → RFC 3339 at midnight UTC. */
export function feedDate(date: string): string {
  const [day, time] = date.split('T')
  const [y, m, d] = day.split('-')
  return `${y}-${m}-${d ?? '01'}T${time ? `${time.slice(0, 5)}:00` : '00:00:00'}Z`
}

/** Site-relative links ('/timeline/…') made absolute; feed readers have no page to resolve them against. */
function absolute(href: string, siteUrl: string): string {
  return href.startsWith('/') && !href.startsWith('//') ? `${siteUrl}${href}` : href
}

/** Done and in-progress entries with a date, newest first. */
export function feedEntries(entries: readonly TimelineEntry[]): TimelineEntry[] {
  return entries
    .filter((e) => e.status !== 'planned' && e.date)
    .sort((a, b) => (a.date! < b.date! ? 1 : a.date! > b.date! ? -1 : 0))
}

export function buildAtomFeed(
  entries: readonly TimelineEntry[],
  locale: Locale,
  siteUrl: string,
  max = 30,
  spec?: FeedSpec,
): string {
  const items = feedEntries(entries).slice(0, max)
  const home = `${siteUrl}/`
  const self = `${siteUrl}${spec ? spec.path[locale] : FEED_PATH[locale]}`
  const html = spec ? `${siteUrl}${localePath(spec.page, locale)}` : `${siteUrl}${localePath('/', locale)}?tab=timeline`
  const updated = items[0] ? feedDate(items[0].date!) : '1970-01-01T00:00:00Z'
  const lang = locale === 'de' ? 'de' : 'en'

  const body = items.map((e) => {
    // The id stays the timeline anchor it has always been, so readers do
    // not see old entries as new; the link goes to the entry's own page.
    const link = `${home}?tab=timeline#tl-${e.id}`
    const page = `${siteUrl}${localePath(entryPath(e.id), locale)}`
    const status = STATUS[locale][e.status as 'now' | 'done']
    const text = [pick(e.text, locale), pick(e.aside, locale)].filter(Boolean).join('\n\n')
    const links = (e.links ?? []).map((l) => `\n    <link rel="related" href="${escapeXml(absolute(l.href, siteUrl))}" title="${escapeXml(pick(l.label, locale))}"/>`)
    const tags = (e.tags ?? []).map((t) => `\n    <category term="${escapeXml(t)}"/>`)
    // The post's picture as an enclosure, which most readers show as its
    // preview. Never the still of an 18+ video.
    const visual = entryVisual(e)
    const image =
      visual && !visual.sensitive
        ? `\n    <link rel="enclosure" type="${visual.src.endsWith('.png') ? 'image/png' : visual.src.endsWith('.jpg') ? 'image/jpeg' : 'image/webp'}" href="${escapeXml(absolute(visual.src, siteUrl))}"/>`
        : ''
    // The whole post for readers that show it: summary, picture, write-up.
    // HTML inside Atom is escaped text, so it is built first and escaped once.
    const p = (t: string) => `<p>${escapeXml(t)}</p>`
    const content = [
      ...[e.text, e.aside].flatMap((t) => paragraphs(t, locale)).map(p),
      visual && !visual.sensitive
        ? `<p><img src="${escapeXml(absolute(visual.src, siteUrl))}" alt="${escapeXml(pick(e.title, locale))}"/></p>`
        : '',
      ...paragraphs(e.body, locale).map(p),
    ]
      .filter(Boolean)
      .join('')
    return `  <entry>
    <id>${escapeXml(link)}</id>
    <title>${escapeXml(pick(e.title, locale))}</title>
    <link rel="alternate" type="text/html" href="${escapeXml(page)}"/>${image}${links.join('')}
    <updated>${feedDate(e.date!)}</updated>
    <category term="${e.status}" label="${escapeXml(status)}"/>${tags.join('')}
    <summary type="text">${escapeXml(text || pick(e.title, locale))}</summary>${content ? `\n    <content type="html">${escapeXml(content)}</content>` : ''}
  </entry>`
  })

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
  <id>${escapeXml(self)}</id>
  <title>${escapeXml((spec?.title ?? TITLE)[locale])}</title>
  <subtitle>${escapeXml((spec?.subtitle ?? SUBTITLE)[locale])}</subtitle>
  <link rel="self" type="application/atom+xml" href="${escapeXml(self)}"/>
  <link rel="alternate" type="text/html" href="${escapeXml(html)}"/>
  <author><name>arn-c0de</name><uri>https://github.com/arn-c0de</uri></author>
  <updated>${updated}</updated>
${body.join('\n')}
</feed>
`
}
