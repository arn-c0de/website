import type { TimelineTable } from '@/timeline.config'

/** Shared shape of the long QLink subpages (Station NADIR, QLife). */
export type Text = { en: string; de: string }

export type ArticleFigure = {
  src: string
  width: number
  height: number
  alt: Text
  caption: Text
  /** UTC day the picture was rendered or recorded; left out for drawings. */
  date?: string
  /** Open the file itself on click (floor plans are unreadable when small). */
  zoom?: boolean
  /** A larger copy to open on click instead of `src` (the big 2D maps). */
  full?: string
}

export type ArticleSection = {
  id: string
  title: Text
  paragraphs?: Text[]
  list?: Text[]
  figure?: ArticleFigure
  gallery?: ArticleFigure[]
  table?: TimelineTable
  links?: { label: Text; href: string }[]
}

export type Article = {
  path: string
  /** Where the back link leads when it is not the QLink page. */
  parent?: { path: string; label: string }
  /** The page's own name, the same in both languages. */
  title: string
  description: Text
  hero: ArticleFigure
  facts: [Text, Text][]
  sections: ArticleSection[]
}

export const NADIR_PATH = '/projects/qlink/nadir/'
export const NADIR_TITLE = 'Station NADIR'
export const QLIFE_PATH = '/projects/qlink/qlife/'
export const QLIFE_TITLE = 'QLife'

export const ZONE_PATH = '/projects/qlink/zone/'
export const ZONE_TITLE = 'Exclusion Zone'

export const PACKS_PATH = '/projects/qlink/packs/'
export const PACKS_TITLE = 'Content Packs'
export const SCP_PACK_PATH = '/projects/qlink/packs/scp/'
export const SCP_PACK_TITLE = 'SCP Pack'

export const same = (s: string): Text => ({ en: s, de: s })
