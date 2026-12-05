import type { Metadata } from 'next'
import { BASE_PATH, asset } from '@/lib/basePath'
import { RootDocument, rootMetadata, rootViewport } from '@/lib/rootLayout'

/**
 * GitHub Pages serves this for every path under the site that is not a file,
 * so it is the page a stale or mistyped link lands on. Next ships a bare
 * default otherwise: black on white, no styling, and no way back.
 *
 * Deliberately static markup — no AppShell, no repository data, nothing to
 * fetch. The tab links are the same query strings the app itself uses. One
 * page serves both languages, so it says it in both.
 *
 * A global-not-found rather than a not-found: the pages have two root
 * layouts, one per language, so there is no single layout to render this in
 * and it brings its own document.
 */
export const viewport = rootViewport

export const metadata: Metadata = {
  metadataBase: rootMetadata.metadataBase,
  title: 'Not found — arn-c0de',
  robots: { index: false, follow: true },
}

/**
 * English lives at the root and German under /de/, so /en/… is a natural
 * guess that is not a page. GitHub Pages cannot redirect, but it serves this
 * file for the miss: forward to the same address without the /en, before
 * anything is painted. replace() keeps the wrong address out of the history.
 */
const forwardEnglish = `
try {
  var base = ${JSON.stringify(BASE_PATH)};
  var p = location.pathname.slice(base.length);
  if (p === '/en' || p.indexOf('/en/') === 0) {
    // Asking for /en is choosing English: remember it, or a German browser is sent on to /de/.
    try { localStorage.setItem('locale', 'en'); } catch (e) {}
    location.replace(base + (p.slice(3) || '/') + location.search + location.hash);
  }
} catch (e) {}
`

const WAYS_IN = [
  { href: '?tab=projects', label: 'Projects' },
  { href: '?tab=timeline', label: 'Timeline' },
  { href: '?tab=stack', label: 'Stack' },
  { href: '?tab=about', label: 'About' },
  { href: '?tab=contact', label: 'Contact' },
  { href: 'qlink/', label: 'QLink' },
]

export default function NotFound() {
  const home = asset('/')

  return (
    <RootDocument lang="en" headScript={forwardEnglish}>
    <main className="main">
      <div className="pane">
        <div className="pane__head">
          <p className="tag">404</p>
          <h1 className="pane__title">Nothing at this address</h1>
          <p className="pane__lede">
            The link is out of date or was never a page here. Every project, post and topic is
            reachable from the overview, and the search there (⌘K) finds them by name.
          </p>
          <p className="pane__lede" lang="de" style={{ marginTop: 12 }}>
            Unter dieser Adresse gibt es nichts. Alle Projekte, Beiträge und Themen sind von der{' '}
            <a href={`${home}de/`}>deutschen Übersicht</a> aus erreichbar, die Suche dort (⌘K) findet
            sie über den Namen.
          </p>
        </div>

        <div className="hero__actions">
          <a className="btn btn--request" href={home}>
            Back to the overview
          </a>
          {WAYS_IN.map((way) => (
            <a key={way.href} className="btn" href={`${home}${way.href}`}>
              {way.label}
            </a>
          ))}
        </div>
      </div>
    </main>
    </RootDocument>
  )
}
