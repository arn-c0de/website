'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  INQUIRY_EMAIL,
  INQUIRY_TYPES,
  MAILTO_LIMIT,
  QLINK_ASSET_AREAS,
  SERVICE_AREAS,
  TIMELINES,
  buildBody,
  buildMailto,
  buildSubject,
  looksLikeEmail,
  looksLikeGitHubUser,
  type InquiryTypeId,
  type RequestDraft,
  type ServiceAreaId,
} from '@/lib/request'
import { useI18n } from '@/lib/i18n'
import type { Project } from '@/lib/types'
import SearchPicker, { type PickerItem } from './SearchPicker'
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  MailIcon,
  RequestIcon,
  RequestTypeIcon,
  SendIcon,
} from './Icons'

/** One labelled row. Every control in the form sits in one of these. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="frow">
      <span className="frow__label">{label}</span>
      <div className="frow__field">{children}</div>
    </div>
  )
}

/** A numbered section heading, so the form reads as a few short steps. */
function Step({ n, children, aside }: { n: number; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <span className="rq-step">
      <span className="rq-step__n" aria-hidden>
        {n}
      </span>
      <span className="rq-step__title">{children}</span>
      {aside}
    </span>
  )
}

/**
 * A prepared link may pick the type and focus areas, for example the QLink
 * page's `?request=1&type=assets&areas=qlink-weapons,qlink-sounds`. Unknown
 * values are ignored; the parameters fall away when the dialog closes.
 */
function prefill(): { type: InquiryTypeId | null; areas: ServiceAreaId[] } {
  if (typeof location === 'undefined') return { type: null, areas: [] }
  const params = new URLSearchParams(location.search)
  const type = INQUIRY_TYPES.find((t) => t.id === params.get('type'))?.id ?? null
  const wanted = (params.get('areas') ?? '').split(',')
  const areas = SERVICE_AREAS.filter((a) => wanted.includes(a.id)).map((a) => a.id)
  return { type, areas }
}

export default function RequestModal({
  projects,
  selected,
  onSelectedChange,
  onClose,
  preset,
}: {
  projects: Project[]
  selected: string[]
  onSelectedChange: (names: string[]) => void
  onClose: () => void
  /** Type and areas chosen by the page that opened the dialog; else read from the URL. */
  preset?: { type: InquiryTypeId | null; areas: ServiceAreaId[] }
}) {
  const { t: tr } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [initial] = useState(() => preset ?? prefill())
  const [type, setType] = useState<InquiryTypeId>(initial.type ?? 'question')
  const [areas, setAreas] = useState<ServiceAreaId[]>(initial.areas)
  const [github, setGithub] = useState('')
  const [timeline, setTimeline] = useState<RequestDraft['timeline']>(TIMELINES[0])
  const [message, setMessage] = useState('')
  const [touched, setTouched] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showDetails, setShowDetails] = useState(
    selected.length > 0 || initial.areas.some((a) => !a.startsWith('qlink-')),
  )
  const [showPreview, setShowPreview] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  const chosen = useMemo(
    () => selected.map((n) => projects.find((p) => p.name === n)).filter(Boolean) as Project[],
    [selected, projects],
  )

  const areaItems: PickerItem[] = useMemo(
    () =>
      SERVICE_AREAS.map((a) => ({
        id: a.id,
        title: tr(a.title),
        keywords: `${a.title} ${a.keywords}`,
      })),
    [tr],
  )

  /** Searching projects by language, topic or blurb beats scrolling a list. */
  const projectItems: PickerItem[] = useMemo(
    () =>
      projects.filter((p) => !p.noRequests).map((p) => ({
        id: p.name,
        title: p.title,
        keywords: [p.name, p.description ?? '', p.language ?? '', p.category, ...p.topics].join(' '),
        meta: p.language ?? undefined,
      })),
    [projects],
  )

  // Asset contributors are invited to private GitHub repositories, so for
  // them the username is part of the request.
  const wantsGitHub = type === 'assets'
  const draft: RequestDraft = {
    name,
    email,
    type,
    areas,
    timeline,
    message,
    projects: chosen,
    github: wantsGitHub ? github : undefined,
  }
  // The draft follows the interface language, so a German visitor writes a
  // German mail.
  const subject = buildSubject(draft, tr)
  const body = buildBody(draft, tr)
  const mailto = buildMailto(draft, tr)

  const missing: string[] = []
  if (!name.trim()) missing.push(tr('name'))
  if (!looksLikeEmail(email)) missing.push(tr('email'))
  if (!message.trim()) missing.push(tr('message'))
  if (wantsGitHub && !looksLikeGitHubUser(github)) missing.push('GitHub')
  const ready = missing.length === 0

  // Read through a ref rather than depended on: the parent hands this down as
  // a fresh arrow on every one of its renders, and re-running the effect below
  // would move focus again. On a phone that is fatal — opening the keyboard
  // resizes the window, which re-renders the shell, which would pull focus out
  // of the field that was just tapped and shut the keyboard again.
  const closeLatest = useRef(onClose)
  closeLatest.current = onClose

  // Opening the dialog: focus lands inside it, Escape closes it, and the page
  // behind holds still. All of it happens once, for as long as it is open.
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeLatest.current()
      }
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [])

  // Access and licensing requests are about a specific project: tag the
  // matching focus and open the details so the project can be picked.
  useEffect(() => {
    // Asset requests pick their areas right under the type, not in the details.
    if (type === 'assets') {
      setAreas((current) => current.filter((a) => a !== 'unsure'))
      return
    }
    const area = type === 'access' ? 'privateaccess' : type === 'licensing' ? 'licensing' : null
    if (!area) return
    setAreas((current) => (current.includes(area) ? current : [...current.filter((a) => a !== 'unsure'), area]))
    setShowDetails(true)
  }, [type])

  function toggleArea(id: ServiceAreaId) {
    setAreas((current) => {
      if (id === 'unsure') return current.includes(id) ? [] : [id]

      const specific = current.filter((area) => area !== 'unsure')
      return specific.includes(id) ? specific.filter((area) => area !== id) : [...specific, id]
    })
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(
        `${tr('To')}: ${INQUIRY_EMAIL}\n${tr('Subject')}: ${subject}\n\n${body}`,
      )
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* Clipboard blocked — the preview is selectable. */
    }
  }

  const emailInvalid = email.trim() !== '' && !looksLikeEmail(email)
  const githubInvalid = github.trim() !== '' && !looksLikeGitHubUser(github)
  const checks = [
    { key: 'message', label: tr('Message'), done: message.trim() !== '' },
    { key: 'name', label: tr('Name'), done: name.trim() !== '' },
    { key: 'email', label: tr('Email'), done: looksLikeEmail(email) },
    ...(wantsGitHub ? [{ key: 'github', label: 'GitHub', done: looksLikeGitHubUser(github) }] : []),
  ]

  const assetAreas = areas.filter((a) => a.startsWith('qlink-'))
  const otherAreas = areas.filter((a) => !a.startsWith('qlink-'))
  const extras = chosen.length + (wantsGitHub ? otherAreas.length : areas.length)

  // Rendered into the body, so a page that opens the dialog from inside a
  // transformed or clipped section still gets it over the whole viewport.
  if (typeof document === 'undefined') return null
  return createPortal(
    <>
      <div className="scrim" style={{ zIndex: 55 }} onClick={onClose} />
      <div className="modal rq" role="dialog" aria-modal="true" aria-labelledby="request-title">
        <header className="modal__head">
          <span className="modal__mark" aria-hidden>
            <RequestIcon />
          </span>
          <div className="modal__heading">
            <h2 className="modal__title" id="request-title">
              {tr('Start a request')}
            </h2>
            <p className="modal__sub">{tr('Describe what you need. Add details only when they are useful.')}</p>
          </div>
          <button ref={closeRef} type="button" className="iconbtn" onClick={onClose} aria-label={tr('Close')}>
            <CloseIcon />
          </button>
        </header>

        <div className="modal__cols">
          <div className="modal__form">
            {/* Real radio inputs under the options: arrow keys, focus and the
                checked state all come from the browser. */}
            <fieldset className="rq-group">
              <legend className="rq-label">
                <Step n={1}>{tr('What is it about?')}</Step>
              </legend>
              <div className="rq-types">
                {INQUIRY_TYPES.map((option) => (
                  <label key={option.id} className="rq-type">
                    <input
                      type="radio"
                      name="request-type"
                      value={option.id}
                      checked={type === option.id}
                      onChange={() => setType(option.id)}
                    />
                    <span className="rq-type__icon">
                      <RequestTypeIcon type={option.id} />
                    </span>
                    <span className="rq-type__label">{tr(option.label)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {wantsGitHub && (
              <fieldset className="rq-group rq-sub">
                <legend className="rq-label">
                  {tr('Asset areas')}
                  <span className="rq-count">
                    {assetAreas.length ? tr('{n} selected', { n: assetAreas.length }) : ''}
                  </span>
                </legend>
                <div className="rq-chips rq-chips--areas">
                  {QLINK_ASSET_AREAS.map((area) => (
                    <label key={area.id} className="rq-chip rq-chip--check" title={tr(area.text)}>
                      <input
                        type="checkbox"
                        checked={areas.includes(area.id)}
                        onChange={() => toggleArea(area.id)}
                      />
                      <span className="rq-chip__tick" aria-hidden>
                        <CheckIcon />
                      </span>
                      {tr(area.short)}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <label className="rq-group">
              <span className="rq-label">
                <Step
                  n={2}
                  aside={
                    <span className="rq-count" aria-hidden>
                      {message.trim().length > 0 ? message.trim().length : ''}
                    </span>
                  }
                >
                  {tr('What can I help with?')}
                </Step>
              </span>
              <textarea
                className="input input--area rq-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onBlur={() => setTouched(true)}
                rows={4}
                placeholder={tr('Tell me what you need and any useful context.')}
                aria-invalid={touched && !message.trim()}
              />
            </label>

            <fieldset className="rq-group">
              <legend className="rq-label">
                <Step n={3}>{tr('Contact')}</Step>
              </legend>
              <div className={`rq-row${wantsGitHub ? ' rq-row--3' : ''}`}>
                <label className="rq-field">
                  <span className="rq-field__label">{tr('Name')}</span>
                  <input
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder={tr('Jane Doe')}
                    autoComplete="name"
                    aria-invalid={touched && !name.trim()}
                  />
                </label>
                <label className="rq-field">
                  <span className="rq-field__label">{tr('Email')}</span>
                  <input
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder={tr('jane@example.com')}
                    autoComplete="email"
                    aria-invalid={emailInvalid || (touched && !looksLikeEmail(email))}
                    aria-describedby={emailInvalid ? 'request-email-error' : undefined}
                  />
                </label>
                {wantsGitHub && (
                  <label className="rq-field">
                    <span className="rq-field__label">{tr('GitHub username')}</span>
                    <input
                      className="input"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      onBlur={() => setTouched(true)}
                      placeholder="octocat"
                      autoComplete="username"
                      spellCheck={false}
                      aria-invalid={githubInvalid || (touched && !looksLikeGitHubUser(github))}
                      aria-describedby="request-github-hint"
                    />
                  </label>
                )}
              </div>
              {emailInvalid && (
                <span className="rq-error" id="request-email-error">
                  {tr('That address does not look complete yet.')}
                </span>
              )}
              {wantsGitHub && (
                <span className={githubInvalid ? 'rq-error' : 'rq-note'} id="request-github-hint">
                  {githubInvalid
                    ? tr('That does not look like a GitHub username.')
                    : tr('The invitation to the private area repositories goes to this account. Two-factor authentication is required.')}
                </span>
              )}
            </fieldset>

            <details
              className="request-more"
              open={showDetails}
              onToggle={(event) => setShowDetails(event.currentTarget.open)}
            >
              <summary>
                <span>{tr('Optional details')}</span>
                <span className="request-more__hint">
                  {extras
                    ? `${tr(timeline)} · ${tr('{n} selected', { n: extras })}`
                    : `${tr(timeline)} · ${tr('Project or focus')}`}
                </span>
              </summary>
              <div className="request-more__body">
                <Row label={tr('Timing')}>
                  <div className="rq-chips" role="radiogroup" aria-label={tr('Timing')}>
                    {TIMELINES.map((option) => (
                      <label key={option} className="rq-chip">
                        <input
                          type="radio"
                          name="request-timeline"
                          value={option}
                          checked={timeline === option}
                          onChange={() => setTimeline(option)}
                        />
                        {tr(option)}
                      </label>
                    ))}
                  </div>
                </Row>

                <Row label={areas.length ? `${tr('Focus')} (${areas.length})` : tr('Focus')}>
                  <SearchPicker
                    items={areaItems}
                    selected={areas}
                    onToggle={(id) => toggleArea(id as ServiceAreaId)}
                    placeholder={tr('Search topics — PCVR, access, Rust…')}
                    label={tr('Search focus areas')}
                  />
                </Row>

                <Row label={chosen.length ? `${tr('Projects')} (${chosen.length})` : tr('Projects')}>
                  <SearchPicker
                    items={projectItems}
                    selected={selected}
                    onToggle={(id) =>
                      onSelectedChange(
                        selected.includes(id) ? selected.filter((n) => n !== id) : [...selected, id],
                      )
                    }
                    placeholder={tr('Search projects — esp32, python, rag…')}
                    label={tr('Search projects')}
                  />
                </Row>
              </div>
            </details>

            {/* Phones get the preview on demand instead of below a long form. */}
            <button
              type="button"
              className="rq-previewtoggle"
              aria-expanded={showPreview}
              aria-controls="request-preview"
              onClick={() => setShowPreview((open) => !open)}
            >
              <MailIcon />
              {showPreview ? tr('Hide preview') : tr('Show preview')}
            </button>
          </div>

          <aside className="modal__preview" id="request-preview" data-open={showPreview}>
            <div className="rq-mail">
              <div className="rq-mail__bar">
                <MailIcon />
                <em>{tr('Preview')}</em>
              </div>
              <dl className="rq-mail__head">
                <dt>{tr('To')}</dt>
                <dd className="mono">{INQUIRY_EMAIL}</dd>
                <dt>{tr('Subject')}</dt>
                <dd>{subject}</dd>
              </dl>
              <pre className="rq-mail__body">{body}</pre>
            </div>
            <p className="rq-note">
              {mailto.length > MAILTO_LIMIT
                ? tr('Long message — use Copy draft, some mail apps truncate links.')
                : tr('Nothing is sent from here. You send it from your own mail app.')}
            </p>
          </aside>
        </div>

        <footer className="modal__foot">
          <ul className="rq-checks" aria-label={tr('Required')}>
            {checks.map((check) => (
              <li
                key={check.key}
                data-done={check.done}
                data-missing={touched && !check.done}
              >
                <span className="rq-checks__dot" aria-hidden>
                  {check.done && <CheckIcon />}
                </span>
                {check.label}
                <span className="sr-only">{check.done ? tr('done') : tr('missing')}</span>
              </li>
            ))}
          </ul>
          <div className="modal__actions">
            <button
              type="button"
              className={`btn${copied ? ' btn--copied' : ''}`}
              onClick={copyDraft}
            >
              <span className="btn__icon" key={copied ? 'done' : 'idle'}>
                {copied ? <CheckIcon /> : <CopyIcon />}
              </span>
              {copied ? tr('Copied') : tr('Copy draft')}
            </button>
            <a
              className={`btn btn--request${ready ? '' : ' btn--disabled'}`}
              href={ready ? mailto : undefined}
              aria-disabled={!ready}
              onClick={(e) => {
                if (!ready) {
                  e.preventDefault()
                  setTouched(true)
                }
              }}
            >
              <SendIcon />
              {tr('Open in email app')}
            </a>
          </div>
        </footer>
      </div>
    </>,
    document.body,
  )
}
