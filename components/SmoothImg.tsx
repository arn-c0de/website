'use client'

import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'
import { responsive } from '@/lib/images'
import { usePlaceholder } from '@/lib/usePlaceholder'

/**
 * A lazy picture whose box shows its blurred 16 px stand-in until it has
 * loaded, instead of an empty frame (lib/usePlaceholder.ts). The stand-in
 * goes once the picture is there, so a transparent picture never shows it
 * through. An 18+ still gets none: it stays veiled until asked for.
 */
export default function SmoothImg({
  src,
  sizes,
  sensitive = false,
  style,
  ...rest
}: { src: string; sizes: string; sensitive?: boolean } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'sizes'>) {
  const [done, setDone] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (ref.current?.complete) setDone(true)
  }, [])
  const blur = usePlaceholder(src, !sensitive && !done)
  return (
    <img
      ref={ref}
      {...responsive(src, sizes)}
      loading="lazy"
      decoding="async"
      {...rest}
      data-sensitive={sensitive || undefined}
      style={blur ? { ...style, background: `center / cover no-repeat url(${blur})` } : style}
      onLoad={() => setDone(true)}
    />
  )
}
