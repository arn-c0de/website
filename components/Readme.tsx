'use client'

import { useEffect, useState } from 'react'
import { loadReadme } from '@/lib/github'
import { useI18n } from '@/lib/i18n'
import { prepareReadme, unparkImages, type PreparedReadme } from '@/lib/readmeHtml'
import config from '@/projects.config'
import type { Project } from '@/lib/types'

/**
 * A repository's readme, fetched from the GitHub API when it mounts. Used by
 * the detail panel and by the project pages; key it by repo name so stepping
 * to another project starts from a clean state.
 */
export default function Readme({
  project,
  prerendered,
}: {
  project: Project
  /** Baked in at build time (project pages); when present nothing is fetched. */
  prerendered?: PreparedReadme | null
}) {
  const { t } = useI18n()
  const [readme, setReadme] = useState<{ withImages: string; withoutImages: string; images: number } | null>(() =>
    prerendered
      ? { withImages: unparkImages(prerendered.html), withoutImages: prerendered.html, images: prerendered.images }
      : null,
  )
  const [readmeState, setReadmeState] = useState<'loading' | 'ready' | 'missing'>(prerendered ? 'ready' : 'loading')
  const [imagesShown, setImagesShown] = useState(false)

  useEffect(() => {
    if (prerendered) return
    if (project.isPrivate) {
      setReadmeState('missing')
      setReadme(null)
      return
    }
    const controller = new AbortController()
    setReadmeState('loading')
    setReadme(null)
    setImagesShown(false)
    loadReadme(project.name, controller.signal).then((html) => {
      if (controller.signal.aborted) return
      if (html) {
        // The same allowlist as for the prerendered pages.
        const p = prepareReadme(html, config.username, project.name)
        setReadme({ withImages: unparkImages(p.html), withoutImages: p.html, images: p.images })
        setReadmeState('ready')
      } else {
        setReadmeState('missing')
      }
    })
    return () => controller.abort()
  }, [project.name, project.isPrivate, prerendered])

  return (
    <>
      {readmeState === 'loading' && (
        <div className="skeleton" style={{ height: 160 }} aria-label={t('Loading readme')} />
      )}
      {readmeState === 'missing' && (
        <p style={{ color: 'var(--text-faint)', fontSize: 13.5, margin: 0 }}>
          {project.isPrivate
            ? t(project.noRequests ? 'PANEL_PRIVATE_CLOSED' : 'PANEL_PRIVATE')
            : t('Readme could not be loaded — open the repository on GitHub instead.')}
        </p>
      )}
      {readmeState === 'ready' && readme && (
        <>
          {readme.images > 0 && !imagesShown && (
            <div className="callout" style={{ marginBottom: 14 }}>
              {t('This readme embeds')}{' '}
              <strong>
                {t(readme.images === 1 ? '{n} image' : '{n} images', { n: readme.images })}
              </strong>{' '}
              {t('README_IMAGES')}
              <div style={{ marginTop: 10 }}>
                <button type="button" className="btn" onClick={() => setImagesShown(true)}>
                  {t('Load images')}
                </button>
              </div>
            </div>
          )}
          <div
            className={`readme${imagesShown ? '' : ' readme--noimg'}`}
            dangerouslySetInnerHTML={{
              __html: imagesShown ? readme.withImages : readme.withoutImages,
            }}
          />
        </>
      )}
    </>
  )
}
