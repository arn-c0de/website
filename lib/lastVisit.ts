/**
 * "New since your last visit", kept in the browser only. localStorage holds
 * when the visitor was last here; sessionStorage holds the value that was
 * there when this visit began, so moving between pages within one visit
 * keeps the same posts marked instead of clearing them on the next click.
 * A first visit marks nothing: everything would be new.
 */

/** Now in the timeline's date format, UTC, to the minute. */
export function visitStamp(date = new Date()): string {
  return date.toISOString().slice(0, 16)
}

/**
 * Whether a post dated `date` ('YYYY-MM', 'YYYY-MM-DD' or with 'THH:MM')
 * came after `since`. Compared as text, which puts '2026-11' before any
 * visit in November: a post dated by month alone is never new within its
 * own month, which errs on the quiet side.
 */
export function isNewSince(date: string | undefined, since: string | null): boolean {
  return !!date && !!since && date > since
}
