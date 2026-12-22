'use client'

import { QLINK_PATH } from '@/lib/qlinkPath'
import { ARTICLE_SIZES, responsive } from '@/lib/images'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import {
  hospitalFigure,
  medicalCases,
  medicalDescription,
  medicalDifficulties,
  medicalSections,
  type MedicalFigure,
} from '@/lib/qlinkMedical'
import { medicalCaptures } from '@/lib/qlinkMedicalCaptures'
import { MEDICAL_TITLE } from '@/lib/qlinkMedicalLink'
import PageChrome, { CopyPageLink } from './PageChrome'

export default function QLinkMedicalPage({ locale }: { locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <MedicalContent />
    </I18nProvider>
  )
}

function Capture({ figure, eager = false }: { figure: MedicalFigure; eager?: boolean }) {
  const { locale } = useI18n()

  return (
    <figure className="medical__capture">
      <img
        {...responsive('/medical/' + figure.image + '.webp', ARTICLE_SIZES)}
        alt={figure.alt[locale]}
        width={medicalCaptures[figure.image].width}
        height={medicalCaptures[figure.image].height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <figcaption>
        {figure.caption[locale]}
        <span className="medical__rendered">
          {locale === 'de' ? 'Gerendert: ' : 'Rendered: '}
          <time dateTime={medicalCaptures[figure.image].renderedAt}>
            {medicalCaptures[figure.image].renderedAt.replace('T', ' ').replace('Z', ' UTC')}
          </time>
        </span>
      </figcaption>
    </figure>
  )
}

function MedicalContent() {
  const { href, locale, t } = useI18n()

  return (
    <PageChrome back={{ href: href(QLINK_PATH), label: 'QLink' }} action={<CopyPageLink />}>
      <article className="pane medical">
        <header className="medical__hero">
          <div className="pp-head__text">
            <p className="pp-head__kicker">QLink</p>
            <h1 className="pp-head__title">{MEDICAL_TITLE}</h1>
            <p className="pp-head__lede">{medicalDescription[locale]}</p>
          </div>
          <Capture figure={hospitalFigure} eager />
        </header>

        <div className="medical__layout">
          <nav className="medical__contents" aria-labelledby="medical-contents">
            <h2 className="pp-label" id="medical-contents">{t('On this page')}</h2>
            <ul>
              {medicalSections.map(({ id, title }) => (
                <li key={id}><a href={'#' + id}>{title[locale]}</a></li>
              ))}
              <li><a href="#cases">{t('Patient cases')}</a></li>
            </ul>
          </nav>

          <div className="medical__body">
            {medicalSections.map(({ id, title, paragraphs, figure, gallery }) => (
              <section key={id} id={id} aria-labelledby={id + '-title'}>
                <h2 id={id + '-title'}>{title[locale]}</h2>
                {paragraphs.map((paragraph) => <p key={paragraph.en}>{paragraph[locale]}</p>)}
                {figure && <Capture figure={figure} />}
                {gallery && (
                  <div className="medical__gallery">
                    {gallery.map((image) => <Capture key={image.image} figure={image} />)}
                  </div>
                )}
              </section>
            ))}

            <section id="cases" aria-labelledby="cases-title">
              <h2 id="cases-title">{t('Patient cases')}</h2>
              <p>{t('MEDICAL_CASES_LEDE')}</p>
              <table className="medical__cases">
                <thead>
                  <tr><th scope="col">{t('Case')}</th><th scope="col">{t('Difficulty')}</th></tr>
                </thead>
                <tbody>
                  {medicalCases.map(({ title, difficulty }) => (
                    <tr key={title.en}>
                      <th scope="row">{title[locale]}</th>
                      <td>{medicalDifficulties[difficulty][locale]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </div>
      </article>
    </PageChrome>
  )
}
