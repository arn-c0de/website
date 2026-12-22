'use client'

import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { fetchWorldMaps, mapImageUrl, MAP_GALLERY, MAP_REFRESH_MS, type WorldMap, type MapCapture } from '@/lib/qlinkWorldMaps'
import SmoothImg from './SmoothImg'

/** Live public GitHub gallery; no website redeploy is needed for new map captures. */
export default function QLinkWorldMaps() {
  const { t, locale } = useI18n()
  const [maps, setMaps] = useState<WorldMap[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  // Nothing is asked of GitHub until the visitor opens the section.
  const [opened, setOpened] = useState(false)
  useEffect(() => {
    if (!opened) return
    const controller = new AbortController()
    let running = false
    async function refresh() {
      if (running || document.hidden) return
      running = true
      try {
        const next = await fetchWorldMaps(controller.signal)
        if (!controller.signal.aborted) { setMaps(next); setFailed(false) }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      } finally {
        running = false
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void refresh()
    const interval = window.setInterval(() => { void refresh() }, MAP_REFRESH_MS)
    const focus = () => { void refresh() }
    window.addEventListener('focus', focus)
    document.addEventListener('visibilitychange', focus)
    return () => { controller.abort(); window.clearInterval(interval); window.removeEventListener('focus', focus); document.removeEventListener('visibilitychange', focus) }
  }, [opened])
  const shown = useMemo(() => maps.filter((map) => `${map.name} ${map.slug} ${map.category} ${map.summary}`.toLowerCase().includes(query.trim().toLowerCase())), [maps, query])
  const date = (capture: MapCapture) => new Date(capture.rendered).toLocaleString(locale === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'UTC' }) + ' UTC'
  return (
    <section className="qlp__section qwm" id="world-maps" aria-labelledby="world-maps-title">
      <details className="qwm__fold" onToggle={(e) => setOpened(e.currentTarget.open)}>
        <summary><h2 className="pp-label" id="world-maps-title">{t('2D world maps')}</h2></summary>
        <p className="qlp__help-text">{t('QLINK_WORLD_MAPS')}</p>
        <a className="tl-link" href={MAP_GALLERY} target="_blank" rel="noopener noreferrer">{t('Full map atlas on GitHub')}</a>
        <p className="qlp__note">{t('Schematic editor maps. Some categories and vegetation outlines are approximate.')}</p>
        {loading && <p role="status">{t('Loading maps from GitHub…')}</p>}
        {failed && <p role="status">{t('The map gallery could not be refreshed. Previously loaded maps remain visible.')}</p>}
        {maps.length > 0 && <>
          <label className="qwm__search">{t('Find a world')}
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('World name, category or description')} />
          </label>
          <p className="qlp__note" aria-live="polite">{t('{shown} of {total} maps', { shown: shown.length, total: maps.length })}</p>
          <div className="qwm__worlds">
            {shown.map((map) => <article className="qwm__world" key={map.slug}>
              <h3>{map.name}</h3>
              <p className="qlp__note">{map.category}</p>
              <p className="qlp__help-text" lang="en">{map.summary}</p>
              <div className="qwm__images">
                {(['overview', 'detail'] as const).map((kind) => {
                  const image = map[kind]
                  const label = kind === 'overview' ? t('Simple overview') : t('Detailed view')
                  const src = mapImageUrl(image)
                  return <figure key={kind}>
                    <a href={src} target="_blank" rel="noopener noreferrer" aria-label={t('Open {name}: {view}', { name: map.name, view: label })}>
                      <SmoothImg src={src} sizes="(min-width: 800px) 22vw, 48vw" width={image.width} height={image.height} alt={t('{name}: {view}', { name: map.name, view: label })} />
                    </a>
                    <figcaption><strong>{label}</strong><br />{t('Rendered:')} <time dateTime={image.rendered}>{date(image)}</time></figcaption>
                  </figure>
                })}
              </div>
            </article>)}
          </div>
        </>}
      </details>
    </section>
  )
}
