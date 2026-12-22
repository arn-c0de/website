'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { asset } from '@/lib/basePath'
import { searchProjects } from '@/lib/github'
import { entryPath, formatTimelineDate, pick, seriesPath, tagPath } from '@/lib/timelineEntry'
// Type only: the module itself pulls in the whole timeline and is fetched on demand.
import type { SearchIndex } from '@/lib/searchIndex'
import { reviewPath } from '@/lib/review'
import type { Project } from '@/lib/types'
import { useI18n } from '@/lib/i18n'
import type { Tab } from '@/lib/useAppState'
import { SearchIcon, StarIcon } from './Icons'

interface Command {
  id: string
  group: 'Navigate' | 'Projects' | 'Posts' | 'Tags' | 'Links'
  name: string
  hint?: string
  meta?: string
  run: () => void
}

/**
 * The topbar search: a button that expands into an inline input sliding out
 * to the left, with results in a dropdown anchored underneath — no modal.
 * ⌘K / Ctrl-K toggles it, "/" opens it, Escape and clicking outside close it.
 */
const EMPTY_INDEX: SearchIndex = { posts: [], tags: [], series: [], years: [] }

export default function TopSearch({
  projects,
  onNavigate,
  onOpenProject,
  onStartRequest,
}: {
  projects: Project[]
  onNavigate: (tab: Tab) => void
  onOpenProject: (name: string) => void
  onStartRequest: () => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
  }, [])

  const openSearch = useCallback(() => {
    setOpen(true)
    // Focus once the input exists; the width transition doesn't block focus.
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [])

  // The other pages have no search of their own; their search button comes
  // here with ?search=1, which opens it on arrival.
  useEffect(() => {
    if (new URLSearchParams(location.search).get('search') === '1') openSearch()
  }, [openSearch])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing =
        e.target instanceof HTMLElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      // Under an open dialog the search is out of reach; so are its keys.
      if (document.querySelector('dialog[open]')) return
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        if (open) close()
        else openSearch()
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault()
        openSearch()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close, openSearch])

  // Clicking or tapping anywhere outside collapses the search again.
  useEffect(() => {
    if (!open) return
    function onDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, close])

  const { t: tr, labels, locale, href } = useI18n()
  // Posts, tags, series and year reviews come from the whole timeline; it
  // is fetched the first time the search opens (or is pointed at).
  const [index, setIndex] = useState<SearchIndex>(EMPTY_INDEX)
  const wanted = useRef(false)
  const loadIndex = useCallback(() => {
    if (wanted.current) return
    wanted.current = true
    import('@/lib/searchIndex').then(
      (m) => setIndex(m.buildSearchIndex(projects)),
      () => (wanted.current = false),
    )
  }, [projects])
  useEffect(() => {
    if (open) loadIndex()
  }, [open, loadIndex])
  const { posts, tags } = index
  const commands = useMemo<Command[]>(() => {
    const tabs: { tab: Tab; label: string; hint: string }[] = [
      { tab: 'overview', label: labels.overview, hint: tr('A bit of everything on one page') },
      { tab: 'projects', label: labels.projects, hint: tr('Browse the repository grid') },
      { tab: 'timeline', label: labels.timeline, hint: tr('Planned, in progress and done') },
      { tab: 'stack', label: labels.stack, hint: tr('Languages, domains and topics') },
      { tab: 'about', label: labels.about, hint: tr('Focus areas and working principles') },
      { tab: 'contact', label: labels.contact, hint: tr('SimpleX, email and PGP key') },
    ]

    const matched = searchProjects(projects, query).slice(0, 8)
    const q = query.trim().toLowerCase()
    const matchedPosts = q
      ? posts
          .filter((e) =>
            [e.title, e.text, e.aside ?? '', e.body ?? '', ...(e.tags ?? [])]
              .map((v) => (typeof v === 'string' ? v : `${v.en} ${v.de}`))
              .join(' ')
              .toLowerCase()
              .includes(q),
          )
          .slice(0, 6)
      : []
    // Series and year reviews, found by their name.
    const matchedSeries = q
      ? index.series
          .filter(({ title }) => `${pick(title, 'en')} ${pick(title, 'de')}`.toLowerCase().includes(q))
          .slice(0, 3)
      : []
    const matchedYears = q
      ? index.years.filter((year) => q.length >= 3 && [`${year} in review`, `rückblick ${year}`, 'year in review', 'jahresrückblick'].some((n) => n.includes(q)))
      : []
    // Tags with a page, matched by name: a way into everything on one topic.
    const matchedTags = q ? tags.filter(({ tag }) => tag.includes(q)).slice(0, 4) : []

    return [
      ...tabs.map<Command>((t) => ({
        id: `tab:${t.tab}`,
        group: 'Navigate',
        name: t.label,
        hint: t.hint,
        run: () => {
          onNavigate(t.tab)
          close()
        },
      })),
      ...matched.map<Command>((p) => ({
        id: `project:${p.name}`,
        group: 'Projects',
        name: p.title,
        hint: p.description ?? p.category,
        meta: `★ ${p.stargazers_count}`,
        run: () => {
          onOpenProject(p.name)
          close()
        },
      })),
      ...matchedTags.map<Command>(({ tag, count }) => ({
        id: `tag:${tag}`,
        group: 'Tags',
        name: `#${tag}`,
        hint: tr(count === 1 ? '{n} post' : '{n} posts', { n: count }),
        run: () => {
          close()
          location.href = href(tagPath(tag))
        },
      })),
      ...matchedSeries.map<Command>(({ key, title, parts }) => ({
        id: `series:${key}`,
        group: 'Tags',
        name: pick(title, locale),
        hint: `${tr('Series')} · ${tr('{n} posts', { n: parts })}`,
        run: () => {
          close()
          location.href = href(seriesPath(key))
        },
      })),
      ...matchedYears.map<Command>((year) => ({
        id: `review:${year}`,
        group: 'Tags',
        name: tr('{year} in review', { year }),
        hint: tr('Year in review'),
        run: () => {
          close()
          location.href = href(reviewPath(year))
        },
      })),
      ...matchedPosts.map<Command>((e) => ({
        id: `post:${e.id}`,
        group: 'Posts',
        name: pick(e.title, locale),
        hint: pick(e.text, locale),
        meta: e.date ? formatTimelineDate(e.date, locale) : undefined,
        run: () => {
          close()
          location.href = href(entryPath(e.id))
        },
      })),
      {
        id: 'action:request',
        group: 'Navigate',
        name: tr('Start a request'),
        hint: tr('Build an inquiry email to send'),
        run: () => {
          onStartRequest()
          close()
        },
      },
      {
        id: 'link:github',
        group: 'Links',
        name: tr('Open GitHub profile'),
        hint: 'github.com/arn-c0de',
        run: () => {
          window.open('https://github.com/arn-c0de', '_blank', 'noopener,noreferrer')
          close()
        },
      },
    ]
  }, [projects, index, posts, tags, query, locale, onNavigate, onOpenProject, onStartRequest, close, tr, labels])

  // Tab entries are filtered by name, project entries are pre-filtered above.
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter(
      (c) =>
        c.group === 'Projects' ||
        c.group === 'Posts' ||
        c.group === 'Tags' ||
        `${c.name} ${c.hint ?? ''}`.toLowerCase().includes(q),
    )
  }, [commands, query])

  // Also when the list itself changes: the highlighted row must exist.
  useEffect(() => setActive(0), [query, results.length])

  // Keep the highlighted row inside the scroll viewport.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      // Only the search closes, not whatever else listens for Escape.
      e.stopPropagation()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % Math.max(1, results.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i - 1 + results.length) % Math.max(1, results.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      results[active]?.run()
    }
  }

  let lastGroup = ''
  // The key the platform uses; decided after mount so the prerendered page and the browser agree.
  const [shortcut, setShortcut] = useState('Ctrl K')
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘K')
  }, [])

  return (
    <div className={`tsearch${open ? ' tsearch--open' : ''}`} ref={rootRef}>
      <input
        ref={inputRef}
        className="tsearch__input"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onInputKey}
        placeholder={tr('Search projects or jump to a section…')}
        aria-label={tr('Search projects and sections')}
        role="combobox"
        aria-expanded={open}
        aria-controls={open && results.length > 0 ? 'tsearch-list' : undefined}
        aria-activedescendant={open && results[active] ? `tsearch-opt-${active}` : undefined}
        aria-autocomplete="list"
        // Collapsed, the field has no width: out of the accessibility tree too.
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
      />

      <button
        type="button"
        className="iconbtn tsearch__toggle"
        onClick={() => (open ? close() : openSearch())}
        onPointerEnter={loadIndex}
        onFocus={loadIndex}
        aria-label={open ? tr('Close search') : `${tr('Open search')} ${shortcut}`}
        aria-keyshortcuts="Meta+K Control+K"
        aria-expanded={open}
      >
        <SearchIcon />
        {!open && (
          <span
            className="kbd tsearch__hint"
            style={{ border: 0, background: 'none', padding: 0 }}
          >
            {shortcut}
          </span>
        )}
      </button>

      {open && (
        <div className="tsearch__drop" role="dialog" aria-label={tr('Search results')}>
          {results.length === 0 ? (
            <div className="palette__empty">{tr('No matches for “{query}”', { query })}</div>
          ) : (
            <ul className="palette__list" id="tsearch-list" ref={listRef} role="listbox">
              {results.map((cmd, i) => {
                const showGroup = cmd.group !== lastGroup
                lastGroup = cmd.group
                return (
                  <li key={cmd.id} role="presentation">
                    {showGroup && (
                      <div className="palette__group" role="presentation">
                        {tr(cmd.group)}
                      </div>
                    )}
                    <button
                      type="button"
                      className="palette__item"
                      id={`tsearch-opt-${i}`}
                      data-active={i === active}
                      role="option"
                      aria-selected={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={cmd.run}
                    >
                      <span style={{ minWidth: 0 }}>
                        <span className="palette__item-name">{cmd.name}</span>
                        {cmd.hint && <span className="palette__item-desc"> — {cmd.hint}</span>}
                      </span>
                      {cmd.meta && (
                        <span className="palette__item-meta">
                          {cmd.meta.startsWith('★ ') ? (
                            <>
                              <StarIcon /> {cmd.meta.slice(2)}
                            </>
                          ) : (
                            cmd.meta
                          )}
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="palette__foot">
            <span>
              <span className="kbd">↑↓</span> {tr('navigate')}
            </span>
            <span>
              <span className="kbd">↵</span> {tr('open')}
            </span>
            <span>
              <span className="kbd">esc</span> {tr('close')}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
