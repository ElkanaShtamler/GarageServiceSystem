import { useMemo } from 'react'
import { Link } from 'react-router'
import { getVehicleHistory } from '../api/services'
import type { ServiceRecordDetails } from '../api/types'
import { useAsync } from '../hooks/useAsync'
import { formatDate } from '../utils/dates'

/** Links to the other records of the same vehicle. */
export function RelatedServices({ record }: { record: ServiceRecordDetails }) {
  const { id, licensePlate } = record
  const history = useAsync(useMemo(() => (signal: AbortSignal) => getVehicleHistory(licensePlate, signal), [licensePlate]))
  const others = history.data?.filter((other) => other.id !== id) ?? []

  return (
    <section className="history" aria-labelledby="related-title">
      <h3 id="related-title">טיפולים נוספים לרכב זה</h3>
      {history.loading && <p className="hint">טוען...</p>}
      {history.error && <p className="hint">לא ניתן לטעון כרגע את הטיפולים הנוספים</p>}
      {!history.loading && history.data && others.length === 0 && <p className="hint">אין טיפולים נוספים לרכב זה</p>}
      {others.length > 0 && (
        <ul className="history__list">
          {others.map((other) => (
            <li key={other.id}>
              <Link to={`/dashboard/${other.id}`} className="history__item history__item--link">
                <span className="history__top">
                  <strong>{formatDate(other.createdAt)}</strong>
                  <span className="muted">טופל על ידי {other.createdByName}</span>
                </span>
                <span className="clamp">{other.faultDescription}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
