import {
  INQUIRY_TYPES,
  SERVICE_AREAS,
  TIMELINES,
  type InquiryTypeId,
  type RequestDraft,
  type ServiceAreaId,
} from './request'

/**
 * A request being written survives closing the dialog, a reload or a lost
 * tab: it is kept in the visitor's own browser (localStorage) and nowhere
 * else. It is dropped once the mail app was opened and the dialog closed,
 * when the visitor discards it, or after a month.
 */

export const DRAFT_KEY = 'arn-c0de:request-draft'
const MAX_AGE_MS = 30 * 24 * 3600 * 1000

export interface StoredDraft {
  name: string
  email: string
  github: string
  type: InquiryTypeId
  areas: ServiceAreaId[]
  timeline: RequestDraft['timeline']
  message: string
  encrypt: boolean
  /** Epoch milliseconds of the last change. */
  savedAt: number
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function store(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null // Blocked storage (privacy mode, sandboxed frame).
  }
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/** Reads a saved draft; anything unknown, stale or malformed counts as none. */
export function parseDraft(raw: string | null, now = Date.now()): StoredDraft | null {
  if (!raw) return null
  let data: Record<string, unknown>
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (!data || typeof data !== 'object') return null
  const savedAt = typeof data.savedAt === 'number' ? data.savedAt : 0
  if (now - savedAt > MAX_AGE_MS) return null

  const type = INQUIRY_TYPES.find((t) => t.id === data.type)?.id ?? 'question'
  const wanted = Array.isArray(data.areas) ? data.areas : []
  const areas = SERVICE_AREAS.filter((a) => wanted.includes(a.id)).map((a) => a.id)
  const timeline = TIMELINES.find((t) => t === data.timeline) ?? TIMELINES[0]
  const draft: StoredDraft = {
    name: text(data.name, 200),
    email: text(data.email, 200),
    github: text(data.github, 60),
    type,
    areas,
    timeline,
    message: text(data.message, 20000),
    encrypt: data.encrypt === true,
    savedAt,
  }
  return hasContent(draft) ? draft : null
}

/** Whether there is anything worth keeping: typed text, not just defaults. */
export function hasContent(d: Pick<StoredDraft, 'name' | 'email' | 'github' | 'message'>): boolean {
  return [d.name, d.email, d.github, d.message].some((v) => v.trim() !== '')
}

export function loadDraft(): StoredDraft | null {
  return parseDraft(store()?.getItem(DRAFT_KEY) ?? null)
}

export function saveDraft(draft: Omit<StoredDraft, 'savedAt'>): void {
  const s = store()
  if (!s) return
  try {
    if (hasContent(draft)) s.setItem(DRAFT_KEY, JSON.stringify({ ...draft, savedAt: Date.now() }))
    else s.removeItem(DRAFT_KEY)
  } catch {
    /* Quota or blocked storage: the draft just is not kept. */
  }
}

export function clearDraft(): void {
  try {
    store()?.removeItem(DRAFT_KEY)
  } catch {
    /* Nothing to clear. */
  }
}
