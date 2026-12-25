import { useEffect, useRef, type ReactNode } from 'react'

interface ConfirmDialogProps {
  title: string
  confirmLabel: string
  busyLabel: string
  busy: boolean
  error: string | null
  onConfirm: () => void
  onClose: () => void
  children: ReactNode
}

/** Asks before a destructive action. It cannot be closed while the action is running. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, confirmLabel, busyLabel, busy, error, onConfirm, onClose, children } = props
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current!
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="dialog dialog--confirm"
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onCancel={(event) => {
        if (busy) event.preventDefault()
      }}
      onClose={onClose}
    >
      <div className="dialog__content">
        <h2 id="confirm-title">{title}</h2>
        <div id="confirm-text">{children}</div>
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog__actions">
          {/* First, so it gets the initial focus and Enter does not delete by accident. */}
          <button
            type="button"
            className="button button--secondary"
            disabled={busy}
            onClick={() => dialogRef.current?.close()}
          >
            ביטול
          </button>
          <button type="button" className="button button--danger" disabled={busy} onClick={onConfirm}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
