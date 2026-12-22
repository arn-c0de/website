'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { TimelineImage, TimelineVideoFile, TimelineYouTube } from '@/timeline.config'
import { asset } from '@/lib/basePath'
import { FIGURE_SIZES, intrinsicSize, largestVariant, responsive } from '@/lib/images'
import { usePlaceholder } from '@/lib/usePlaceholder'
import { useModalDialog } from '@/lib/useModalDialog'
import { useI18n, type Locale } from '@/lib/i18n'
import { usePrefersReducedMotion } from '@/lib/useMotion'
import { ageRestriction, pick } from '@/lib/timelineEntry'
import { youtubeEmbedUrl, youtubeId, youtubeStart, youtubeWatchUrl } from '@/lib/video'
import { ArrowIcon, ChevronIcon, CloseIcon, PlayIcon } from './Icons'
import SmoothImg from './SmoothImg'

/**
 * The pictures and videos of a timeline entry, and the enlarged picture.
 * A module of its own so a post's page can show them without loading the
 * timeline tab, which brings every entry with it.
 */

export function Figure({
  image,
  locale,
  slot,
  onZoom,
  sizes = FIGURE_SIZES,
}: {
  image: TimelineImage
  locale: Locale
  slot: string
  onZoom: (image: TimelineImage) => void
  /** How wide the picture is shown, for the browser's pick of a smaller copy. */
  sizes?: string
}) {
  const { t } = useI18n()
  const alt = pick(image.alt, locale)
  const caption = pick(image.caption, locale)
  const fit = image.fit ?? 'cover'
  // Until the picture has loaded its frame shows a 16 px copy stretched to
  // fit (lib/usePlaceholder.ts), so a blurred hint of it is there at once; the picture then fades
  // in over it. Only marked as loading once the page runs, and only when it
  // has not arrived yet, so without script nothing is ever hidden.
  const blur = usePlaceholder(image.src, fit === 'cover')
  const [loading, setLoading] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (imgRef.current && !imgRef.current.complete) setLoading(true)
  }, [])
  // Pointing at a picture swaps in the original at full resolution, which
  // also has it ready when it is enlarged.
  const [full, setFull] = useState(false)
  const sharpen = () => setFull(true)
  const picture = full ? { src: asset(image.src) } : responsive(image.src, sizes)
  return (
    <figure className={slotClass(slot)} data-fit={fit}>
      <button
        type="button"
        className="tl-figure__zoom"
        onClick={() => onZoom(image)}
        onPointerEnter={sharpen}
        onFocus={sharpen}
        aria-label={t('Enlarge image: {alt}', { alt })}
        style={blur ? { backgroundImage: `url(${blur})` } : undefined}
      >
        <img
          ref={imgRef}
          {...picture}
          alt={alt}
          loading="lazy"
          decoding="async"
          data-loading={loading || undefined}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
        />
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

const slotClass = (slot: string) => `tl-figure tl-figure--${slot.startsWith('g') ? 'g' : slot}`

/**
 * A YouTube video behind a click: until it is pressed the page makes no
 * request to YouTube at all — no thumbnail, no script — which is what the
 * privacy note promises. Pressing play swaps in the youtube-nocookie player.
 */
export function YouTubeFigure({ video, locale, slot }: { video: TimelineYouTube; locale: Locale; slot: string }) {
  const { t } = useI18n()
  const [playing, setPlaying] = useState(false)
  // An 18+ video's still stays blurred until the visitor asks to see it.
  const [revealed, setRevealed] = useState(false)
  const id = youtubeId(video.youtube)
  const start = youtubeStart(video.youtube)
  const title = pick(video.title, locale)
  const caption = pick(video.caption, locale)
  // YouTube refuses 18+ videos in an embedded player, so those link out.
  const restricted = ageRestriction(video)
  if (!id) return null
  const veiled = restricted !== null && !!video.poster && !revealed

  // The visible title and hint are the accessible name; the hidden prefix
  // says what pressing it does (WCAG 2.5.3: the name contains what is shown).
  const label = (
    <>
      <span className="sr-only">{restricted ? t('Watch on YouTube:') : t('Play video:')}</span>
      {video.poster && <SmoothImg src={video.poster} sizes={FIGURE_SIZES} alt="" />}
      {restricted && <span className="tl-video__age">18+</span>}
      <span className="tl-video__play" aria-hidden>
        <PlayIcon />
      </span>
      <span className="tl-video__label">
        <strong>{title}</strong>
        <span>{restricted ? t('Age-restricted: plays on YouTube') : t('Loads from YouTube when you press play')}</span>
      </span>
    </>
  )

  return (
    <figure className={`${slotClass(slot)} tl-video`} data-kind="youtube" data-age={restricted ? '18' : undefined}>
      <div className="tl-video__frame">
        {playing ? (
          <iframe
            // The button that was pressed is gone; focus goes on into the player.
            ref={(frame) => frame?.focus()}
            src={youtubeEmbedUrl(id, start)}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : veiled ? (
          <div className="tl-video__facade tl-video__veil">
            <img {...responsive(video.poster!, FIGURE_SIZES)} alt="" loading="lazy" decoding="async" data-sensitive />
            <span className="tl-video__age">18+</span>
            <span className="tl-video__veil-text">
              <strong>{pick(restricted!, locale)}</strong>
              <button type="button" className="btn btn--sm" onClick={() => setRevealed(true)}>
                {t('Show preview')}
              </button>
            </span>
          </div>
        ) : restricted ? (
          <a
            className="tl-video__facade"
            href={youtubeWatchUrl(id, start)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        ) : (
          <button
            type="button"
            className="tl-video__facade"
            onClick={() => setPlaying(true)}
          >
            {label}
          </button>
        )}
      </div>
      <figcaption className="tl-video__meta">
        {restricted ? <span>{pick(restricted, locale)}</span> : caption && <span>{caption}</span>}
        <a href={youtubeWatchUrl(id, start)} target="_blank" rel="noopener noreferrer">
          {t('Watch on YouTube')}
          <ArrowIcon />
        </a>
      </figcaption>
    </figure>
  )
}

/** A video file from this site. `loop` makes it a silent preview clip. */
export function VideoFigure({ video, locale, slot }: { video: TimelineVideoFile; locale: Locale; slot: string }) {
  const reduced = usePrefersReducedMotion()
  const title = pick(video.title, locale)
  const caption = pick(video.caption, locale)
  // A looping preview only plays by itself when motion is welcome; otherwise
  // it gets the normal controls and waits.
  const preview = video.loop && !reduced
  return (
    <figure className={`${slotClass(slot)} tl-video`} data-kind="file">
      <div className="tl-video__frame">
        <video
          src={asset(video.video)}
          poster={video.poster ? asset(video.poster) : undefined}
          title={title}
          aria-label={title}
          preload="metadata"
          playsInline
          controls={!preview}
          {...(preview ? { autoPlay: true, muted: true, loop: true } : {})}
        />
      </div>
      {caption && (
        <figcaption className="tl-video__meta">
          <span>{caption}</span>
        </figcaption>
      )}
    </figure>
  )
}

/** Full-size view of one picture. Escape, the button or the backdrop closes it. */
/** An enlarged picture together with the pictures it can be paged through. */
export interface Zoomed {
  image: TimelineImage
  set: TimelineImage[]
}

export function Lightbox({
  image,
  images = [],
  onShow,
  locale,
  onClose,
}: {
  image: TimelineImage
  /** The entry's pictures; with more than one, arrows, the arrow keys and a swipe move between them. */
  images?: TimelineImage[]
  onShow?: (image: TimelineImage) => void
  locale: Locale
  onClose: () => void
}) {
  const { t } = useI18n()
  const closeRef = useRef<HTMLButtonElement>(null)
  const index = images.findIndex((i) => i.src === image.src)
  const paged = images.length > 1 && index >= 0 && !!onShow
  const step = (by: number) => {
    if (paged) onShow!(images[(index + by + images.length) % images.length])
  }
  // The key handler is bound once; it reads what is current through this.
  const latest = useRef({ onClose, step })
  latest.current = { onClose, step }
  const touchX = useRef<number | null>(null)

  const dialog = useModalDialog(() => latest.current.onClose())
  useEffect(() => closeRef.current?.focus(), [])

  // The pictures either side are fetched ahead, so paging shows them at once.
  useEffect(() => {
    if (!paged) return
    for (const by of [1, -1]) {
      const next = images[(index + by + images.length) % images.length]
      new Image().src = asset(next.src)
    }
  }, [paged, index, images])

  const alt = pick(image.alt, locale)
  const caption = pick(image.caption, locale)
  // The box takes the picture's shape at once, and shows the smaller copy
  // the page most likely has already, until the original has arrived.
  const size = intrinsicSize(image.src)
  const preview = largestVariant(image.src)
  // Portalled to <body>: the pane is animated, and a transformed ancestor
  // would pin a position: fixed overlay to the pane instead of the window.
  return createPortal(
    <dialog
      {...dialog}
      className="lightbox"
      aria-label={alt}
      // Anywhere beside the picture closes: the dialog fills the window.
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        else if (e.key === 'ArrowLeft') step(-1)
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const dx = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
      }}
    >
      <button ref={closeRef} type="button" className="iconbtn lightbox__close" aria-label={t('Close image')} onClick={onClose}>
        <CloseIcon />
      </button>
      {paged && (
        <>
          <button
            type="button"
            className="iconbtn lightbox__step lightbox__step--prev"
            aria-label={t('Previous image')}
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
          >
            <ChevronIcon dir="left" />
          </button>
          <button
            type="button"
            className="iconbtn lightbox__step lightbox__step--next"
            aria-label={t('Next image')}
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
          >
            <ChevronIcon dir="right" />
          </button>
        </>
      )}
      <figure className="lightbox__figure" onClick={(e) => e.stopPropagation()}>
        {/* Keyed by the picture, so the next one does not show the last one's pixels while it loads. */}
        <img
          key={image.src}
          src={asset(image.src)}
          alt={alt}
          {...size}
          style={
            size
              ? ({
                  '--w': `${size.width}px`,
                  '--ratio': size.width / size.height,
                  ...(preview && { backgroundImage: `url(${asset(preview)})` }),
                } as React.CSSProperties)
              : undefined
          }
        />
        {(caption || alt || paged) && (
          <figcaption>
            {paged && (
              <span className="lightbox__count" aria-live="polite">
                {index + 1} / {images.length}
              </span>
            )}
            {caption || alt}
          </figcaption>
        )}
      </figure>
    </dialog>,
    document.body,
  )
}
