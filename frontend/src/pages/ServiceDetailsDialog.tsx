import { useEffect, useMemo, useRef } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getService } from '../api/services'
import type { ServiceRecordDetails } from '../api/types'
import { DetailsList } from '../components/DetailsList'
import { ErrorState } from '../components/ErrorState'
import { PlateBadge } from '../components/PlateBadge'
import { Spinner } from '../components/Spinner'
import { useAsync } from '../hooks/useAsync'
import { formatDateTime } from '../utils/dates'

/** Opens over the dashboard. It has its own URL, so a record can be linked to directly. */
export function ServiceDetailsDialog() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const record = useAsync(useMemo(() => (signal: AbortSignal) => getService(id, signal), [id]))

  // The native modal dialog traps focus and closes on Escape.
  useEffect(() => {
    const dialog = dialogRef.current!
    if (!dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={() => navigate('/dashboard')}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="dialog__content">
        <header className="dialog__header">
          <h2 id="dialog-title">פרטי טיפול</h2>
          <button type="button" className="button button--secondary" onClick={close}>
            סגירה
          </button>
        </header>
        {record.loading && <Spinner label="טוען פרטי טיפול..." />}
        {record.error && <ErrorState message={record.error} onRetry={record.retry} />}
        {record.data && <Details record={record.data} />}
      </div>
    </dialog>
  )
}

function Details({ record }: { record: ServiceRecordDetails }) {
  return (
    <>
      <PlateBadge plate={record.licensePlate} large />
      <DetailsList
        items={[
          ['יצרן', record.manufacturer],
          ['דגם', record.model],
          ['שנת ייצור', record.year],
          ['צבע', record.color],
          ['סוג דלק', record.fuelType],
          ['רמת גימור', record.trim],
          ['מועד קליטה', formatDateTime(record.createdAt)],
          ['טופל על ידי', record.createdByName],
        ]}
      />
      <section>
        <h3>תיאור התקלה</h3>
        <p className="long-text">{record.faultDescription}</p>
      </section>
      <section>
        <h3>אופן הטיפול</h3>
        <p className="long-text">{record.treatmentDetails}</p>
      </section>
      <section>
        <h3>חתימה</h3>
        <img className="signature-image" src={record.signatureBase64} alt="חתימת הלקוח" />
      </section>
    </>
  )
}
