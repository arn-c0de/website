'use client'

import { useEffect, useRef } from 'react'
import { formatRelative } from '@/lib/format'

/**
 * "3 days ago", safe to prerender. The static HTML carries the text as of
 * build time; the browser's clock can already be a day further, which would
 * be a hydration mismatch (React #418). So hydration keeps the built text and
 * an effect right after mount writes the visitor's clock into it.
 */
export default function RelativeTime({
  iso,
  locale,
  className,
}: {
  iso: string
  locale: 'en' | 'de'
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // Hydration leaves the built text in place, and React — which already holds
  // today's text — then sees nothing to write. So it is written here.
  useEffect(() => {
    const now = formatRelative(iso, locale)
    if (ref.current && ref.current.textContent !== now) ref.current.textContent = now
  }, [iso, locale])
  return (
    <span ref={ref} className={className} suppressHydrationWarning>
      {formatRelative(iso, locale)}
    </span>
  )
}
