'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useModalDialog } from '@/lib/useModalDialog'
import { createPortal } from 'react-dom'
import {
  INQUIRY_EMAIL,
  INQUIRY_TYPES,
  MAILTO_LIMIT,
  QLINK_ASSET_AREAS,
  SERVICE_AREAS,
  TIMELINES,
  buildBody,
  buildSubject,
  looksLikeEmail,
  looksLikeGitHubUser,
  type InquiryTypeId,
  type RequestDraft,
  type ServiceAreaId,
} from '@/lib/request'
import { encryptForArn, preloadEncryption } from '@/lib/encrypt'
import { clearDraft, loadDraft, saveDraft } from '@/lib/requestDraft'
import { useI18n } from '@/lib/i18n'
import type { Project } from '@/lib/types'
import SearchPicker, { type PickerItem } from './SearchPicker'
import {
  CheckIcon,
  CloseIcon,
  CopyIcon,
  LockIcon,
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
  const [initial] = useState(() => preset ?? prefill())
  // A draft from an earlier visit comes back whole, unless the link that
  // opened the dialog asks for another type: then only the contact fields do.
  const [saved] = useState(loadDraft)
  const whole = saved !== null && (!initial.type || initial.type === saved.type)
  const [name, setName] = useState(saved?.name ?? '')
  const [email, setEmail] = useState(saved?.email ?? '')
  const [type, setType] = useState<InquiryTypeId>(initial.type ?? (whole ? saved.type : 'question'))
  const [areas, setAreas] = useState<ServiceAreaId[]>(
    initial.areas.length || !whole ? initial.areas : saved.areas,
  )
  const [github, setGithub] = useState(saved?.github ?? '')
  const [timeline, setTimeline] = useState<RequestDraft['timeline']>(whole ? saved.timeline : TIMELINES[0])
  const [message, setMessage] = useState(whole ? saved.message : '')
  const [restored, setRestored] = useState(whole && saved.message.trim() !== '')
  // Phones fold the type list to the chosen one once it is picked.
  const [typeOpen, setTypeOpen] = useState(!initial.type && !restored)
  // Set once the mail app was opened; closing the dialog then drops the draft.
  const [sent, setSent] = useState(false)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const githubRef = useRef<HTMLInputElement>(null)
  const sendRef = useRef<HTMLAnchorElement>(null)
  // Fields the visitor has left, and whether sending was tried: a field is
  // only called out once it was its own turn, not when another one was left.
  const [touched, setTouched] = useState(false)
  const [left, setLeft] = useState<Record<string, boolean>>({})
  const leave = (key: string) => () => setLeft((current) => (current[key] ? current : { ...current, [key]: true }))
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
  const plainSubject = buildSubject(draft, tr)
  const body = buildBody(draft, tr)

  // Encrypted to the key on the Contact tab, in the browser. The subject of a
  // mail is never encrypted, so it says nothing about the request then.
  const [encrypt, setEncrypt] = useState(whole ? saved.encrypt : false)
  const [armored, setArmored] = useState<{ text: string; of: string } | null>(null)
  const [encryptFailed, setEncryptFailed] = useState(false)
  useEffect(() => {
    if (!encrypt) return
    let current = true
    const timer = setTimeout(() => {
      encryptForArn(body)
        .then((text) => {
          if (!current) return
          setArmored({ text, of: body })
          setEncryptFailed(false)
        })
        .catch(() => current && setEncryptFailed(true))
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [encrypt, body])
  const sealed = encrypt && armored?.of === body ? armored.text : null
  const sealing = encrypt && !sealed && !encryptFailed

  const subject = encrypt ? tr('Encrypted request') : plainSubject
  const shownBody = encrypt ? (sealed ?? '') : body
  const mailtoFor = (text: string) => {
    const params = new URLSearchParams({ subject, body: text })
    // URLSearchParams encodes spaces as "+", which mail clients show literally.
    return `mailto:${INQUIRY_EMAIL}?${params.toString().replace(/\+/g, '%20')}`
  }
  const fullMailto = mailtoFor(shownBody)
  // An encrypted block is long; past the limit the mail opens with the
  // subject only and the block is pasted from the clipboard.
  const bodyFits = fullMailto.length <= MAILTO_LIMIT
  const mailto = encrypt && !bodyFits ? mailtoFor('') : fullMailto

  const missing: string[] = []
  if (!name.trim()) missing.push(tr('name'))
  if (!looksLikeEmail(email)) missing.push(tr('email'))
  if (!message.trim()) missing.push(tr('message'))
  if (wantsGitHub && !looksLikeGitHubUser(github)) missing.push('GitHub')
  const ready = missing.length === 0 && (!encrypt || sealed !== null)

  // Read through a ref rather than depended on: the parent hands this down as
  // a fresh arrow on every one of its renders, and re-running the effect below
  // would move focus again. On a phone that is fatal — opening the keyboard
  // resizes the window, which re-renders the shell, which would pull focus out
  // of the field that was just tapped and shut the keyboard again.
  const close = () => {
    if (sent) clearDraft()
    onClose()
  }
  const closeLatest = useRef(close)
  closeLatest.current = close

  // The fields in the order the footer lists them; the first one still
  // missing is where a blocked send, or the dialog opening, takes the cursor.
  const fields = [
    { key: 'message', ref: messageRef, done: message.trim() !== '' },
    { key: 'name', ref: nameRef, done: name.trim() !== '' },
    { key: 'email', ref: emailRef, done: looksLikeEmail(email) },
    ...(wantsGitHub ? [{ key: 'github', ref: githubRef, done: looksLikeGitHubUser(github) }] : []),
  ]

  function jumpTo(key: string) {
    const el = fields.find((f) => f.key === key)?.ref.current
    if (!el) return
    el.focus({ preventScroll: true })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }

  /** Opens the mail app when everything is there, else shows what is missing. */
  function trySend() {
    if (ready) {
      sendRef.current?.click()
      return
    }
    setTouched(true)
    const first = fields.find((f) => !f.done)
    if (first) jumpTo(first.key)
  }

  // Opening the dialog: focus lands inside it. Escape, the inert page behind
  // and the focus going back afterwards are the <dialog>'s own doing.
  useEffect(() => {
    // With a mouse and room, straight into the first empty field. On a phone
    // that would throw up the keyboard over the form, so the close button.
    const roomy = matchMedia('(min-width: 801px) and (pointer: fine)').matches
    const first = [messageRef, nameRef, emailRef, githubRef].find((r) => r.current && !r.current.value.trim())
    if (roomy) (first ?? messageRef).current?.focus()
    else closeRef.current?.focus()
  }, [])
  const dialog = useModalDialog(() => closeLatest.current())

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

  // Every change is kept in this browser, a moment after typing stops.
  useEffect(() => {
    const timer = setTimeout(
      () => saveDraft({ name, email, github, type, areas, timeline, message, encrypt }),
      400,
    )
    return () => clearTimeout(timer)
  }, [name, email, github, type, areas, timeline, message, encrypt])

  // Editing after the mail app was opened means another go: keep the draft.
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setSent(false)
  }, [name, email, github, type, areas, timeline, message])

  function discardDraft() {
    clearDraft()
    setRestored(false)
    setMessage('')
    setName('')
    setEmail('')
    setGithub('')
    setType(initial.type ?? 'question')
    setAreas(initial.areas)
    setTimeline(TIMELINES[0])
    setEncrypt(false)
    setTouched(false)
    setLeft({})
    setTypeOpen(!initial.type)
    messageRef.current?.focus()
  }

  function toggleArea(id: ServiceAreaId) {
    setAreas((current) => {
      if (id === 'unsure') return current.includes(id) ? [] : [id]

      const specific = current.filter((area) => area !== 'unsure')
      return specific.includes(id) ? specific.filter((area) => area !== id) : [...specific, id]
    })
  }

  async function copyText(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      /* Clipboard blocked — the preview is selectable. */
      return false
    }
  }

  async function copyDraft() {
    const ok = await copyText(
      encrypt ? shownBody : `${tr('To')}: ${INQUIRY_EMAIL}\n${tr('Subject')}: ${subject}\n\n${body}`,
    )
    if (!ok) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const emailInvalid = email.trim() !== '' && !looksLikeEmail(email)
  const githubInvalid = github.trim() !== '' && !looksLikeGitHubUser(github)
  const labels: Record<string, string> = { message: tr('Message'), name: tr('Name'), email: tr('Email'), github: 'GitHub' }
  const checks = fields.map((f) => ({ key: f.key, label: labels[f.key], done: f.done }))
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
  const shortcut = mac ? '⌘ ↵' : 'Ctrl ↵'

  const assetAreas = areas.filter((a) => a.startsWith('qlink-'))
  const otherAreas = areas.filter((a) => !a.startsWith('qlink-'))
  const extras = chosen.length + (wantsGitHub ? otherAreas.length : areas.length)

  // Rendered into the body, so a page that opens the dialog from inside a
  // transformed or clipped section still gets it over the whole viewport.
  if (typeof document === 'undefined') return null
  return createPortal(
    <dialog
      {...dialog}
      className="modal rq"
      aria-labelledby="request-title"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault()
          trySend()
        }
      }}
    >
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
          <button ref={closeRef} type="button" className="iconbtn" onClick={close} aria-label={tr('Close')}>
            <CloseIcon />
          </button>
        </header>

        <div className="modal__cols">
          <div className="modal__form">
            {restored && (
              <p className="rq-restored" role="status">
                <span>{tr('Your draft is back where you left it.')}</span>
                <button type="button" className="rq-linkbtn" onClick={discardDraft}>
                  {tr('Discard')}
                </button>
              </p>
            )}

            {/* Real radio inputs under the options: arrow keys, focus and the
                checked state all come from the browser. */}
            <fieldset className="rq-group" data-collapsed={!typeOpen}>
              <legend className="rq-label">
                <Step
                  n={1}
                  aside={
                    !typeOpen && (
                      <button type="button" className="rq-linkbtn rq-change" onClick={() => setTypeOpen(true)}>
                        {tr('Change')}
                      </button>
                    )
                  }
                >
                  {tr('What is it about?')}
                </Step>
              </legend>
              <div className="rq-types">
                {INQUIRY_TYPES.map((option) => (
                  <label key={option.id} className="rq-type">
                    <input
                      type="radio"
                      name="request-type"
                      value={option.id}
                      checked={type === option.id}
                      onChange={() => {
                        setType(option.id)
                        setTypeOpen(false)
                      }}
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
                ref={messageRef}
                className="input input--area rq-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onBlur={leave('message')}
                rows={4}
                placeholder={tr('Tell me what you need and any useful context.')}
                aria-invalid={(touched || left.message) && !message.trim()}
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
                    ref={nameRef}
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={leave('name')}
                    placeholder={tr('Jane Doe')}
                    autoComplete="name"
                    aria-invalid={(touched || left.name) && !name.trim()}
                  />
                </label>
                <label className="rq-field">
                  <span className="rq-field__label">{tr('Email')}</span>
                  <input
                    ref={emailRef}
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={leave('email')}
                    placeholder={tr('jane@example.com')}
                    autoComplete="email"
                    aria-invalid={emailInvalid || ((touched || left.email) && !looksLikeEmail(email))}
                    aria-describedby={emailInvalid ? 'request-email-error' : undefined}
                  />
                </label>
                {wantsGitHub && (
                  <label className="rq-field">
                    <span className="rq-field__label">{tr('GitHub username')}</span>
                    <input
                      ref={githubRef}
                      className="input"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      onBlur={leave('github')}
                      placeholder="octocat"
                      autoComplete="username"
                      spellCheck={false}
                      aria-invalid={githubInvalid || ((touched || left.github) && !looksLikeGitHubUser(github))}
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

            <label className="rq-encrypt" onPointerEnter={preloadEncryption} onFocus={preloadEncryption}>
              <input type="checkbox" checked={encrypt} onChange={(e) => setEncrypt(e.target.checked)} />
              <span className="rq-encrypt__switch" aria-hidden />
              <span className="rq-encrypt__text">
                <span className="rq-encrypt__title">
                  <LockIcon />
                  {tr('Encrypt with my PGP key')}
                </span>
                <span className="rq-encrypt__hint">
                  {tr('Encrypted in your browser with the public key from the Contact tab. Only I can read it.')}
                </span>
              </span>
            </label>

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
              {encrypt ? (
                <pre className="rq-mail__body rq-mail__body--sealed" aria-busy={sealing}>
                  {encryptFailed
                    ? tr('Encryption failed in this browser. Turn it off or try another browser.')
                    : sealed ?? tr('Encrypting…')}
                </pre>
              ) : (
                <pre className="rq-mail__body">{body}</pre>
              )}
            </div>
            <p className="rq-note">
              {encrypt
                ? bodyFits
                  ? tr('Encrypted. The block is already in the mail; just send it.')
                  : tr('Encrypted. Copy and open mail copies the block: paste it into the mail and send.')
                : fullMailto.length > MAILTO_LIMIT
                  ? tr('Long message — use Copy draft, some mail apps truncate links.')
                  : tr('Nothing is sent from here. You send it from your own mail app.')}
            </p>
          </aside>
        </div>

        <footer className="modal__foot">
          {sent ? (
            <p className="rq-sent" role="status">
              <span className="rq-checks__dot" aria-hidden>
                <CheckIcon />
              </span>
              <span>
                {tr('Mail app opened.')} {tr('Nothing happened?')}{' '}
                <button type="button" className="rq-linkbtn" onClick={copyDraft}>
                  {copied ? tr('Copied') : tr('Copy the text')}
                </button>{' '}
                {tr('and send it to')} <span className="mono">{INQUIRY_EMAIL}</span>
              </span>
            </p>
          ) : (
            <ul className="rq-checks" aria-label={tr('Required')}>
              {checks.map((check) => (
                <li key={check.key} data-done={check.done} data-missing={(touched || left[check.key]) && !check.done}>
                  <button type="button" onClick={() => jumpTo(check.key)}>
                    <span className="rq-checks__dot" aria-hidden>
                      {check.done && <CheckIcon />}
                    </span>
                    {check.label}
                    <span className="sr-only">{check.done ? tr('done') : tr('missing')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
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
              ref={sendRef}
              className={`btn btn--request${ready ? '' : ' btn--disabled'}`}
              href={ready ? mailto : undefined}
              // Without an address a link is not in the tab order; it stays
              // reachable so pressing it can say what is still missing.
              role={ready ? undefined : 'button'}
              tabIndex={ready ? undefined : 0}
              onKeyDown={(e) => {
                if (ready || (e.key !== 'Enter' && e.key !== ' ')) return
                e.preventDefault()
                trySend()
              }}
              aria-disabled={!ready}
              aria-keyshortcuts="Control+Enter Meta+Enter"
              title={`${tr('Open in email app')} (${shortcut})`}
              onClick={(e) => {
                if (!ready) {
                  e.preventDefault()
                  trySend()
                  return
                }
                // The encrypted block goes to the clipboard as well, so it can
                // be pasted when it did not fit into the link.
                if (encrypt && sealed) void copyText(sealed)
                setSent(true)
              }}
            >
              {encrypt ? <LockIcon /> : <SendIcon />}
              {encrypt && !bodyFits ? tr('Copy and open mail') : tr('Open in email app')}
              <kbd className="rq-kbd" aria-hidden>
                {shortcut}
              </kbd>
            </a>
          </div>
        </footer>
    </dialog>,
    document.body,
  )
}
