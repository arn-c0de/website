'use client'

import { QLINK_PATH } from '@/lib/qlinkPath'
import { asset } from '@/lib/basePath'
import { ARTICLE_SIZES, responsive } from '@/lib/images'
import { I18nProvider, useI18n, type Locale } from '@/lib/i18n'
import type { Article, ArticleFigure } from '@/lib/qlinkArticle'
import DataTable from './DataTable'
import PageChrome, { CopyPageLink } from './PageChrome'

export default function QLinkArticlePage({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <I18nProvider locale={locale}>
      <Content article={article} />
    </I18nProvider>
  )
}

function Figure({ figure, eager = false }: { figure: ArticleFigure; eager?: boolean }) {
  const { locale } = useI18n()
  const image = (
    <img
      {...responsive(figure.src, ARTICLE_SIZES)}
      alt={figure.alt[locale]}
      width={figure.width}
      height={figure.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )

  return (
    <figure className="medical__capture">
      {figure.zoom || figure.full ? <a href={asset(figure.full ?? figure.src)}>{image}</a> : image}
      <figcaption>
        {figure.caption[locale]}
        {figure.date && (
          <span className="medical__rendered">
            <time dateTime={figure.date}>{figure.date} UTC</time>
          </span>
        )}
      </figcaption>
    </figure>
  )
}

function Content({ article }: { article: Article }) {
  const { href, locale, t } = useI18n()

  return (
    <PageChrome back={{ href: href(article.parent?.path ?? QLINK_PATH), label: article.parent?.label ?? 'QLink' }} action={<CopyPageLink />}>
      <article className="pane medical qla">
        <header className="medical__hero">
          <div className="pp-head__text">
            <p className="pp-head__kicker">QLink</p>
            <h1 className="pp-head__title">{article.title}</h1>
            <p className="pp-head__lede">{article.description[locale]}</p>
          </div>
          <Figure figure={article.hero} eager />
        </header>

        <dl className="qlp__facts">
          {article.facts.map(([term, value]) => (
            <div key={term.en}>
              <dt>{term[locale]}</dt>
              <dd>{value[locale]}</dd>
            </div>
          ))}
        </dl>

        <div className="medical__layout">
          <nav className="medical__contents" aria-labelledby="qla-contents">
            <h2 className="pp-label" id="qla-contents">{t('On this page')}</h2>
            <ul>
              {article.sections.map(({ id, title }) => (
                <li key={id}><a href={'#' + id}>{title[locale]}</a></li>
              ))}
            </ul>
          </nav>

          <div className="medical__body">
            {article.sections.map(({ id, title, paragraphs, list, figure, gallery, table, links }) => (
              <section key={id} id={id} aria-labelledby={id + '-title'}>
                <h2 id={id + '-title'}>{title[locale]}</h2>
                {paragraphs?.map((p) => <p key={p.en}>{p[locale]}</p>)}
                {table && <DataTable table={table} locale={locale} />}
                {list && (
                  <ul className="qla__list">
                    {list.map((item) => <li key={item.en}>{item[locale]}</li>)}
                  </ul>
                )}
                {figure && <Figure figure={figure} />}
                {gallery && (
                  <div className="medical__gallery">
                    {gallery.map((g) => <Figure key={g.src} figure={g} />)}
                  </div>
                )}
                {links && (
                  <p className="qla__links">
                    {links.map((link) =>
                      link.href.startsWith('/') ? (
                        <a className="tl-link" key={link.href} href={href(link.href)}>{link.label[locale]}</a>
                      ) : (
                        <a className="tl-link" key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label[locale]}</a>
                      ),
                    )}
                  </p>
                )}
              </section>
            ))}
          </div>
        </div>
      </article>
    </PageChrome>
  )
}
