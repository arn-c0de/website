/**
 * Shared by the two root layouts and the 404 page: metadata, the content
 * security policy and the document itself.
 */
import type { Metadata, Viewport } from 'next'
import { BASE_PATH, OG_IMAGE, SITE_URL, asset } from '@/lib/basePath'
import { FEED_PATH, feedDate } from '@/lib/feed'
import { fraunces, manrope } from '@/lib/fonts'
import { pageProjects, projectHref } from '@/lib/projectPages'
import videoData from '@/data/videos.json'
import { SOCIALS } from '@/lib/socials'
import type { VideoData } from '@/lib/youtube-feed'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/fraunces'
import '@/app/globals.css'

const DESCRIPTION =
  'Open-source projects by arn-c0de: web apps and backends, embedded firmware, local LLM and RAG systems, game AI, network security tooling and Android apps.'

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'arn-c0de (arn-code) — project console',
  description: DESCRIPTION,
  authors: [{ name: 'arn-c0de', url: 'https://github.com/arn-c0de' }],
  manifest: asset('/manifest.webmanifest'),
  // Pinterest domain verification (pinterest.com/arnc0de).
  other: { 'p:domain_verify': '46c8fb6652b22980f18c1b30f6f113e7' },
  // The timeline as Atom, one feed per language — see lib/feed.ts.
  alternates: {
    types: {
      'application/atom+xml': [
        { url: `${SITE_URL}${FEED_PATH.en}`, title: 'arn-c0de — timeline' },
        { url: `${SITE_URL}${FEED_PATH.de}`, title: 'arn-c0de — Zeitstrahl (Deutsch)' },
      ],
    },
  },
  // Favicon and apple-touch icon come from app/icon.png and app/apple-icon.png
  // via Next's file convention, which handles the base path itself.
  openGraph: {
    title: 'arn-c0de (arn-code) — project console',
    description: DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: 'arn-c0de',
    type: 'website',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'arn-c0de (arn-code) — project console',
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
}

export const rootViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0f11' },
  ],
  width: 'device-width',
  initialScale: 1,
}

/**
 * The footer names GitHub's API and QLink's public map files as data sources.
 * The browser enforces those connections, with the content CDN restricted to
 * the public map directory rather than arbitrary remote files.
 *
 * GitHub Pages cannot send headers, so it goes in a meta tag — which means no
 * `frame-ancestors` (header-only) and no nonces, and `script-src` therefore
 * has to allow inline: Next's hydration payload and the theme bootstrap below
 * are both inline scripts. The teeth are in `connect-src` and `img-src`: no
 * fetch, socket or beacon can reach anywhere else, and readme images can only
 * come from where GitHub serves them. The one frame allowed is YouTube's
 * youtube-nocookie.com player, which the timeline only creates on a click.
 */
// The dev server compiles modules through eval(); the exported site never
// does, and this folds to a constant at build time.
const SCRIPT_SRC =
  process.env.NODE_ENV === 'development' ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'"

const CSP = [
  "default-src 'self'",
  "connect-src 'self' https://api.github.com https://raw.githubusercontent.com/arn-c0de/QLink-preview/main/media/world-maps/",
  "img-src 'self' data: https://*.githubusercontent.com https://github.com",
  `script-src ${SCRIPT_SRC}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  // Video files are served from this site; YouTube runs only in its
  // privacy-enhanced player, and only after a visitor presses play.
  "media-src 'self'",
  "frame-src https://www.youtube-nocookie.com",
  "manifest-src 'self'",
  "form-action 'none'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ')

/**
 * Applies the stored theme before first paint. Without this the app flashes
 * the system theme for a frame when the visitor has picked the other one.
 */
const themeBootstrap = `
try {
  var t = localStorage.getItem('theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}
// A link to another tab (?tab=…) arrives on the prerendered overview. It is
// held back until the app has read the address (lib/useAppState.ts), so the
// wrong tab does not flash by first.
try {
  var tab = new URLSearchParams(location.search).get('tab');
  if (tab && tab !== 'overview') document.documentElement.dataset.tabPending = '';
} catch (e) {}
`

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'arn-c0de',
  alternateName: ['arn-code', 'arn_c0de', 'arn code'],
  url: `${SITE_URL}/`,
  sameAs: SOCIALS.map((s) => s.href),
  jobTitle: 'Web and backend developer, apprentice electronics technician',
  description:
    'Builds web apps and their backends, embedded firmware and local AI; in training as an electronics technician for devices and systems.',
  knowsAbout: [
    'Web Development',
    'Backend Development',
    'Embedded Systems',
    'Local LLMs',
    'Network Security',
  ],
}

/**
 * The channel videos the timeline shows, described for search engines. Built
 * from the same data/videos.json the deploy fetches, so it never names a video
 * the page does not have.
 */
const videoJsonLd = (videoData as VideoData).videos.map((v) => ({
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: v.title,
  description: v.summary || v.title,
  uploadDate: feedDate(v.date),
  ...(v.poster ? { thumbnailUrl: `${SITE_URL}${v.poster}` } : {}),
  contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
  embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
  author: { '@type': 'Person', name: 'arn-c0de', url: `${SITE_URL}/` },
}))

/**
 * The document every page sits in. There are two root layouts, one per
 * language (app/(en)/layout.tsx and app/(de)/layout.tsx), so that a German
 * page is served as `<html lang="de">` in its markup rather than being
 * relabelled by a script: crawlers and readers without JavaScript see the
 * right language. Everything the two share lives here.
 */
/**
 * A visitor who chose the other language before, or whose browser is German
 * and who has not chosen, is sent to that page's counterpart. In the head,
 * so it happens before the wrong page is rendered and hydrated. Mirrors
 * `counterpartPath` in lib/localePath.ts.
 */
const followLanguageScript = (lang: 'en' | 'de') => `
try {
  var l = localStorage.getItem('locale');
  var w = l === 'de' || l === 'en' ? l : (navigator.language || '').toLowerCase().indexOf('de') === 0 ? 'de' : null;
  if (w && w !== ${JSON.stringify(lang)}) {
    var base = ${JSON.stringify(BASE_PATH)};
    var p = location.pathname.indexOf(base) === 0 ? location.pathname.slice(base.length) || '/' : location.pathname;
    var bare = p === '/de' || p === '/de/' ? '/' : p.indexOf('/de/') === 0 ? p.slice(3) : p;
    location.replace(base + (w === 'de' ? (bare === '/' ? '/de/' : '/de' + bare) : bare) + location.search + location.hash);
  }
} catch (e) {}
`

export function RootDocument({
  lang,
  children,
  headScript,
  followLanguage = false,
}: {
  lang: 'en' | 'de'
  children: React.ReactNode
  /** Send a visitor who prefers the other language to its page. Not for the 404 page, which has no counterpart. */
  followLanguage?: boolean
  /** Runs before anything is painted; the 404 page uses it to forward /en/… addresses. */
  headScript?: string
}) {
  return (
    <html lang={lang} className={`${manrope.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        {followLanguage && <script dangerouslySetInnerHTML={{ __html: followLanguageScript(lang) }} />}
        {headScript && <script dangerouslySetInnerHTML={{ __html: headScript }} />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }}
        />
        {videoJsonLd.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, '\\u003c') }}
          />
        )}
      </head>
      <body>
        <noscript>
          <div className="noscript">
            <p>
              JavaScript is off, so the tabs, search and project panels do not open. Every page below
              works without it. / JavaScript ist aus, daher öffnen sich Tabs, Suche und Projekt-Panels
              nicht. Alle Seiten unten funktionieren ohne.
            </p>
            <details>
              <summary>Pages / Seiten</summary>
              <ul>
                <li>
                  <a href={asset('/projects/qlink/')}>QLink</a>
                </li>
                <li>
                  <a href={asset('/deepvision/')}>DeepVision-Web</a>
                </li>
                <li>
                  <a href={asset('/agent-office/')}>Agent Office</a>
                </li>
                {pageProjects().map((p) => (
                  <li key={p.name}>
                    <a href={projectHref(p)}>{p.title}</a>
                  </li>
                ))}
                <li>
                  <a href={asset(FEED_PATH.en)}>Feed (Atom, English)</a>
                </li>
                <li>
                  <a href={asset(FEED_PATH.de)}>Feed (Atom, Deutsch)</a>
                </li>
              </ul>
            </details>
          </div>
        </noscript>
        {children}
      </body>
    </html>
  )
}
