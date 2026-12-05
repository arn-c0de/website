'use client'

import { useEffect, useState } from 'react'
import { visitStamp } from './lastVisit'

const LAST = 'arn-last-visit'
const SINCE = 'arn-visit-since'

let cached: string | null | undefined

function readSince(): string | null {
  if (cached !== undefined) return cached
  try {
    const session = sessionStorage.getItem(SINCE)
    if (session !== null) {
      cached = session || null
    } else {
      cached = localStorage.getItem(LAST)
      sessionStorage.setItem(SINCE, cached ?? '')
    }
    localStorage.setItem(LAST, visitStamp())
  } catch {
    // Storage blocked (private mode, settings): nothing is ever marked new.
    cached = null
  }
  return cached
}

/** When this visitor was last here before this visit, or null (first visit, or unknown). */
export function useLastVisit(): string | null {
  const [since, setSince] = useState<string | null>(null)
  useEffect(() => setSince(readSince()), [])
  return since
}
