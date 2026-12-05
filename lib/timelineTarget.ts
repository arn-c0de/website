import { useSyncExternalStore } from 'react'

/**
 * The timeline entry the visitor is being taken to (from an overview card,
 * a project page's #tl-… link). The timeline tab shows its older entries
 * only on request, so it has to know when one of them is the destination.
 */
let target: string | null = null
const listeners = new Set<() => void>()

export function setTimelineTarget(id: string | null) {
  target = id
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useTimelineTarget(): string | null {
  return useSyncExternalStore(subscribe, () => target, () => null)
}
