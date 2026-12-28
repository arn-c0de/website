'use client'

import { useEffect, useRef } from 'react'
import { MERMAID_CLASS } from '@/lib/readmeHtml'

let loading: Promise<typeof import('mermaid').default> | null = null
const loadMermaid = () => {
  loading ??= import('mermaid').then((m) => m.default)
  // A failed download (offline, new deploy) may be tried again later.
  loading.catch(() => (loading = null))
  return loading
}

/**
 * Prepared readme markup, with its Mermaid blocks drawn as diagrams. GitHub's
 * API only sends their source; its own pages draw them with a script this
 * site does not have. Mermaid is large, so it is fetched from this origin
 * once a diagram scrolls into view. The colours are CSS variables
 * (.readme__diagram), so a theme change needs no redraw. Without script, or
 * when a diagram does not parse, its source stays visible.
 */
export default function ReadmeHtml({ html, className }: { html: string; className: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sources = [...(ref.current?.querySelectorAll<HTMLElement>(`pre.${MERMAID_CLASS}`) ?? [])]
    if (!sources.length) return
    let stopped = false
    const cleanups: (() => void)[] = []

    const draw = async (pre: HTMLElement) => {
      const box = document.createElement('div')
      box.className = 'readme__diagram'
      // The source stays for screen readers; the drawing is its visual twin.
      box.setAttribute('aria-hidden', 'true')
      try {
        const mermaid = await loadMermaid()
        if (stopped) return
        pre.before(box)
        const mounted = mermaid.mount(box, pre.textContent ?? '', {
          // Narrower than the column: a wide chart then runs top to bottom at a
          // readable size instead of being shrunk to fit.
          availableWidth: Math.round(box.clientWidth * 0.8),
          config: { securityLevel: 'strict', suppressErrorRendering: true },
        })
        cleanups.push(() => {
          mounted.destroy()
          box.remove()
          pre.classList.remove('sr-only')
        })
        const { width } = await mounted.ready
        box.style.setProperty('--diagram-width', `${width}px`)
        if (!stopped) pre.classList.add('sr-only')
      } catch {
        box.remove()
      }
    }

    // No margin: the library must not count towards a first load that does
    // not show the diagram.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        void draw(entry.target as HTMLElement)
      }
    })
    sources.forEach((pre) => observer.observe(pre))
    return () => {
      stopped = true
      observer.disconnect()
      cleanups.forEach((undo) => undo())
    }
  }, [html])

  return <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
