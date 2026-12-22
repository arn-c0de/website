import variantData from '@/data/image-variants.json'
import { asset } from './basePath'

/** Per picture: its own size and the widths a smaller copy exists in. */
export type ImageVariants = Record<string, { w: number; h: number; v: number[]; p?: 1 }>

/** Site-relative path of a picture's smaller copy, as scripts/generate-image-variants.mjs writes it. */
export function variantPath(src: string, width: number): string {
  const copy = src.startsWith('/timeline/') ? src.replace(/^\/timeline\//, `/timeline/w/${width}/`) : `/timeline/w/${width}/x${src}`
  return copy.replace(/\.[^.]+$/, '.webp')
}

/**
 * What an <img> needs to let the browser pick a smaller copy: `sizes` says
 * how wide the slot is, the browser does the rest. A picture without copies
 * (none generated, or already small) gets its plain `src` and nothing else.
 */
export function responsive(
  src: string,
  sizes: string,
  variants: ImageVariants = variantData as ImageVariants,
): { src: string; srcSet?: string; sizes?: string } {
  if (/^https?:\/\//.test(src)) return { src }
  const known = variants[src]
  if (!known || known.v.length === 0) return { src: asset(src) }
  const srcSet = [...known.v.map((w) => `${asset(variantPath(src, w))} ${w}w`), `${asset(src)} ${known.w}w`].join(', ')
  return { src: asset(src), srcSet, sizes }
}

/** A picture's own width and height, when known, so its box has its shape before it loads. */
export function intrinsicSize(
  src: string,
  variants: ImageVariants = variantData as ImageVariants,
): { width: number; height: number } | undefined {
  const known = variants[src]
  return known ? { width: known.w, height: known.h } : undefined
}

/** Site-relative path of a picture's largest smaller copy, or undefined when it has none. */
export function largestVariant(src: string, variants: ImageVariants = variantData as ImageVariants): string | undefined {
  const widths = variants[src]?.v ?? []
  return widths.length ? variantPath(src, Math.max(...widths)) : undefined
}

/** Where scripts/generate-image-variants.mjs puts the blurred stand-ins, as data URLs by picture. */
export const PLACEHOLDERS_PATH = '/timeline/w/placeholders.json'

/** Whether a picture has a blurred stand-in to show while it loads. */
export function hasPlaceholder(src: string, variants: ImageVariants = variantData as ImageVariants): boolean {
  return variants[src]?.p === 1
}

/** A post card: a third of the page on a desktop, a thumbnail beside the text on a phone. */
export const CARD_SIZES = '(max-width: 860px) 132px, 360px'
/** A picture inside a timeline card: full width on a phone, about half the page otherwise. */
export const FIGURE_SIZES = '(max-width: 760px) 100vw, 560px'
/** A picture on a post's own page. */
export const POST_SIZES = '(max-width: 760px) 100vw, 1100px'
/** A picture in the text column of a QLink article. */
export const ARTICLE_SIZES = '(max-width: 760px) 100vw, 720px'
/** The small still beside an entry in a list. */
export const THUMB_SIZES = '96px'
