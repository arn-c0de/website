'use client'

import { useLayoutEffect, useRef } from 'react'

/**
 * Opens a `<dialog>` as a modal for as long as its component is mounted.
 *
 * The browser then does what a modal promises: the dialog sits in the top
 * layer over everything, the page behind is inert (no Tab into it, and it is
 * gone for a screen reader), Escape asks to close, and focus returns to
 * where it was when the dialog goes. The page holds still through
 * `html:has(dialog[open])` in the styles.
 *
 * `onClose` is called for Escape, for a click on the backdrop and when the
 * browser closed the dialog itself; the caller unmounts it in answer.
 */
export function useModalDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  const latest = useRef(onClose)
  latest.current = onClose

  // A layout effect, so the dialog is open before the caller's own effects
  // put the focus where they want it.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  return {
    ref,
    // Escape: the caller decides, by unmounting. Left to the browser, the
    // dialog would close while the state still says it is open.
    onCancel: (e: React.SyntheticEvent) => {
      e.preventDefault()
      latest.current()
    },
    // A second Escape in a row is not cancelable: follow the browser.
    onClose: () => latest.current(),
    // The backdrop belongs to the dialog element; a click there lands on the
    // dialog itself, outside its box.
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target !== e.currentTarget) return
      const box = e.currentTarget.getBoundingClientRect()
      const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom
      if (!inside) latest.current()
    },
  }
}
