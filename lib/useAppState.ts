'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export const TABS = ['overview', 'projects', 'timeline', 'stack', 'about', 'contact'] as const

/** The tab a bare URL lands on; also the one omitted from the query string. */
const DEFAULT_TAB: Tab = 'overview'
export type Tab = (typeof TABS)[number]

export interface AppState {
  tab: Tab
  /** Repo name of the open detail panel, or null when nothing is open. */
  project: string | null
  /** Whether the request modal is open. */
  request: boolean
  /** Repo names pre-attached to the request, so a prepared link can be shared. */
  requestFor: string[]
}

function parse(search: string): AppState {
  const params = new URLSearchParams(search)
  const tab = params.get('tab') as Tab | null
  const forParam = params.get('for')
  // `?tab=request` was the old address of the request form; keep those links
  // working now that it is a modal rather than a tab.
  const legacyRequestTab = params.get('tab') === 'request'
  return {
    tab: tab && TABS.includes(tab) ? tab : DEFAULT_TAB,
    project: params.get('p'),
    request: params.get('request') === '1' || legacyRequestTab,
    requestFor: forParam ? forParam.split(',').filter(Boolean) : [],
  }
}

/** Parameters other code keeps next to these: the timeline tab's filters (lib/timelineFilters.ts). */
const TIMELINE_ONLY = ['project', 'year', 'status', 'series']

/**
 * The address for a state. Parameters this hook does not own are kept —
 * the timeline's filters are written by the tab itself — except that they
 * leave with their tab.
 */
function serialise(state: AppState): string {
  const params = new URLSearchParams(location.search)
  for (const key of ['tab', 'p', 'request', 'for']) params.delete(key)
  if (state.tab !== 'timeline') for (const key of TIMELINE_ONLY) params.delete(key)
  if (state.tab !== DEFAULT_TAB) params.set('tab', state.tab)
  if (state.project) params.set('p', state.project)
  if (state.request) params.set('request', '1')
  if (state.requestFor.length) params.set('for', state.requestFor.join(','))
  const query = params.toString()
  return query ? `${location.pathname}?${query}` : location.pathname
}

const overlayOpen = (s: AppState) => s.project !== null || s.request

/**
 * Tab, panel and modal state kept in the URL query string, so every view is
 * linkable and the browser's back button behaves the way it does in an app.
 * Query params rather than routes — a static host has no server to resolve
 * deep paths on a hard refresh.
 */
export type Navigate = (next: Partial<AppState>, options?: { replace?: boolean }) => void

export function useAppState(): [AppState, Navigate] {
  const [state, setState] = useState<AppState>({
    tab: DEFAULT_TAB,
    project: null,
    request: false,
    requestFor: [],
  })

  // The latest state, readable outside a render. `navigate` merges against
  // this rather than from inside a setState updater: Next patches
  // `history.pushState` to drive its own router, and calling it from an
  // updater — which React runs while rendering — updates the router mid-render.
  const latest = useRef(state)
  latest.current = state

  // True while the newest history entry is the one that opened the panel
  // or the dialog from a page without either. Closing then goes back to
  // that page instead of adding a step that Back would reopen it from.
  const openedHere = useRef(false)

  // Read the URL after mount; the server-rendered HTML has no query string.
  useEffect(() => {
    const read = () => {
      openedHere.current = false
      const next = parse(location.search)
      latest.current = next
      setState(next)
    }
    read()
    setRead(true)
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])

  // The head script held the prerendered overview back for a ?tab= link
  // (lib/rootLayout.tsx). This runs once the tab from the address has been
  // rendered — an effect, not an animation frame, which a tab in the
  // background never gets.
  const [read, setRead] = useState(false)
  useEffect(() => {
    if (read) delete document.documentElement.dataset.tabPending
  }, [read])

  const navigate = useCallback<Navigate>((next, options) => {
    const previous = latest.current
    const merged = { ...previous, ...next }
    // Written straight away so two calls in one event build on each other.
    latest.current = merged
    setState(merged)

    const url = serialise(merged)
    // Nothing to record: the address already says this (and keeps its #hash).
    if (url === `${location.pathname}${location.search}`) return
    const closes = overlayOpen(previous) && !overlayOpen(merged) && merged.tab === previous.tab
    if (closes && openedHere.current) {
      openedHere.current = false
      history.back()
    } else if (options?.replace) {
      history.replaceState(history.state, '', url)
    } else {
      history.pushState(null, '', url)
      openedHere.current = !overlayOpen(previous) && overlayOpen(merged) && merged.tab === previous.tab
    }
  }, [])

  return [state, navigate]
}
