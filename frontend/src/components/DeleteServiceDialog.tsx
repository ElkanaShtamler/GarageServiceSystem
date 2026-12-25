import { useState } from 'react'
import { ApiError, getErrorMessage } from '../api/client'
import { deleteService } from '../api/services'
import type { ServiceRecordListItem } from '../api/types'
import { ConfirmDialog } from './ConfirmDialog'
import { PlateBadge } from './PlateBadge'

interface DeleteServiceDialogProps {
  record: ServiceRecordListItem
  onDeleted: () => void
  /** The record no longer exists, for example because another manager deleted it. */
  onMissing: () => void
  onClose: () => void
}

export function DeleteServiceDialog({ record, onDeleted, onMissing, onClose }: DeleteServiceDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleConfirm() {
    setBusy(true)
    setError(null)
    try {
      await deleteService(record.id)
      onDeleted()
    } catch (reason) {
      setError(getErrorMessage(reason))
      setBusy(false)
      if (reason instanceof ApiError && reason.status === 404) onMissing()
    }
  }

  return (
    <ConfirmDialog
      title="למחוק את הטיפול?"
      confirmLabel="כן, למחוק"
      busyLabel="מוחק..."
      busy={busy}
      error={error}
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      <p>
        הטיפול ברכב <PlateBadge plate={record.licensePlate} />{' '}
        <bdi>
          {record.manufacturer} {record.model}
        </bdi>{' '}
        יוסר מהמערכת ולא יוצג יותר.
      </p>
    </ConfirmDialog>
  )
}
