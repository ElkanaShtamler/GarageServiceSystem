import { useMemo } from 'react'
import { Link } from 'react-router'
import { getVehicleHistory } from '../api/services'
import type { ServiceRecordListItem } from '../api/types'
import { useAsync } from '../hooks/useAsync'
import { formatDate } from '../utils/dates'

/** Previous records of a vehicle, shown during intake. It is extra information, so a failure never blocks the form. */
export function VehicleHistory({ licensePlate }: { licensePlate: string }) {
  const history = useAsync(useMemo(() => (signal: AbortSignal) => getVehicleHistory(licensePlate, signal), [licensePlate]))

  if (history.loading) return <p className="hint">טוען היסטוריית טיפולים...</p>
  if (history.error || !history.data) {
    return (
      <p className="alert alert--warning" role="status">
        לא ניתן לטעון כרגע את היסטוריית הטיפולים. אפשר להמשיך בקליטה כרגיל.
      </p>
    )
  }
  if (history.data.length === 0) return <p className="hint">אין טיפולים קודמים רשומים לרכב זה במוסך</p>

  return (
    <section className="history" aria-labelledby="history-title">
      <h3 id="history-title">היסטוריית טיפולים קודמים במוסך ({history.data.length})</h3>
      <ul className="history__list">
        {history.data.map((record) => (
          <HistoryItem key={record.id} record={record} />
        ))}
      </ul>
    </section>
  )
}

function HistoryItem({ record }: { record: ServiceRecordListItem }) {
  const date = formatDate(record.createdAt)
  return (
    <li className="history__item">
      <div className="history__top">
        <strong>{date}</strong>
        <span className="muted">טופל על ידי {record.createdByName}</span>
        {/* A new tab, so the details already typed in the intake form are not lost. */}
        <Link
          to={`/dashboard/${record.id}`}
          target="_blank"
          rel="noopener"
          aria-label={`צפייה בטיפול מתאריך ${date} (נפתח בכרטיסייה חדשה)`}
        >
          צפייה בטיפול
        </Link>
      </div>
      <p className="clamp">
        <span className="muted">תקלה:</span> {record.faultDescription}
      </p>
      <p className="clamp">
        <span className="muted">טיפול:</span> {record.treatmentDetails}
      </p>
    </li>
  )
}
