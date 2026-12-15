'use client'

import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import PageChrome from './PageChrome'

/**
 * The privacy policy on its own address (/privacy/), for services that ask
 * for a link. The first block repeats the footer's "Privacy" text.
 */
export default function PrivacyPage({ locale }: { locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <Content />
    </I18nProvider>
  )
}

function Content() {
  const { t, labels, href } = useI18n()
  return (
    <PageChrome back={{ href: href('/'), label: labels.overview }}>
      <article className="pane">
        <header className="pp-head">
          <div className="pp-head__text">
            <h1 className="pp-head__title">{t('Privacy')}</h1>
            <p className="pp-head__lede">{t('PRIVACY_PAGE_LEDE')}</p>
          </div>
        </header>

        <section className="qlp__section">
          <h2 className="pp-label">{t('This website')}</h2>
          <p>{t('PRIVACY_1')}</p>
          <p>
            {t('PRIVACY_2_PRE')} api.github.com {t('PRIVACY_2_POST')}
          </p>
          <p>{t('PRIVACY_VIDEO')}</p>
          <p>{t('PRIVACY_3')}</p>
        </section>

        <section className="qlp__section">
          <h2 className="pp-label">{t('Social accounts and Pinterest')}</h2>
          <p>{t('PRIVACY_SOCIAL')}</p>
          <p>{t('PRIVACY_PINTEREST')}</p>
        </section>

        <section className="qlp__section">
          <h2 className="pp-label">{t('Contact')}</h2>
          <p>{t('PRIVACY_CONTACT')}</p>
        </section>
      </article>
    </PageChrome>
  )
}
