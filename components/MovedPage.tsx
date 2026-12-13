import type { Metadata } from 'next'
import { asset, SITE_URL } from '@/lib/basePath'

export function movedMetadata(to: string): Metadata {
  return { title: 'QLink — arn-c0de', alternates: { canonical: `${SITE_URL}${to}` } }
}

/**
 * An old address of a page that moved. GitHub Pages cannot redirect, so the
 * script forwards at once and keeps #anchors and ?queries; the meta refresh
 * and the link cover a browser without script.
 */
export default function MovedPage({ to }: { to: string }) {
  const href = asset(to)
  return (
    <main>
      <script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(href)}+location.search+location.hash)` }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${href}`} />
      </noscript>
      <p>
        <a href={href}>{href}</a>
      </p>
    </main>
  )
}
