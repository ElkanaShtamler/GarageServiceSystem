import { Link, useNavigate } from 'react-router'
import type { ServiceRecordListItem } from '../api/types'
import { formatDate } from '../utils/dates'
import { ManualEntryBadge } from './ManualEntryBadge'
import { PlateBadge } from './PlateBadge'

const vehicleName = (record: ServiceRecordListItem) => `${record.manufacturer} ${record.model}`

interface ServiceListProps {
  records: ServiceRecordListItem[]
  /** Shows a delete button on every record. Leave out when the user is not allowed to delete. */
  onDelete?: (record: ServiceRecordListItem) => void
}

/** A table on desktop and cards on mobile. CSS shows only one of them. */
export function ServiceList(props: ServiceListProps) {
  return (
    <>
      <ServiceTable {...props} />
      <ServiceCards {...props} />
    </>
  )
}

function ServiceTable({ records, onDelete }: ServiceListProps) {
  const navigate = useNavigate()
  return (
    <table className="services-table">
      <thead>
        <tr>
          <th scope="col">תאריך</th>
          <th scope="col">מספר רישוי</th>
          <th scope="col">רכב</th>
          <th scope="col">תקלה</th>
          <th scope="col">טופל על ידי</th>
          {onDelete && <th scope="col">פעולות</th>}
        </tr>
      </thead>
      <tbody>
        {records.map((record) => (
          <tr key={record.id} onClick={() => navigate(`/dashboard/${record.id}`)}>
            <td>{formatDate(record.createdAt)}</td>
            <td>
              {/* The link makes the row reachable by keyboard. The row click covers the rest. */}
              <Link to={`/dashboard/${record.id}`} onClick={(event) => event.stopPropagation()}>
                <PlateBadge plate={record.licensePlate} />
              </Link>
            </td>
            <td>
              <bdi>{vehicleName(record)}</bdi>
              <span className="muted">{record.year}</span>
              {record.isManuallyEntered && <ManualEntryBadge />}
            </td>
            <td>
              <span className="clamp">{record.faultDescription}</span>
            </td>
            <td>{record.createdByName}</td>
            {onDelete && (
              <td onClick={(event) => event.stopPropagation()}>
                <DeleteButton record={record} onDelete={onDelete} />
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ServiceCards({ records, onDelete }: ServiceListProps) {
  return (
    <ul className="services-cards">
      {records.map((record) => (
        <li key={record.id}>
          <Link to={`/dashboard/${record.id}`}>
            <span className="services-cards__top">
              <PlateBadge plate={record.licensePlate} />
              <span className="muted">{formatDate(record.createdAt)}</span>
            </span>
            <strong>
              <bdi>{vehicleName(record)}</bdi>, {record.year}
            </strong>
            {record.isManuallyEntered && <ManualEntryBadge />}
            <span className="clamp">{record.faultDescription}</span>
            <span className="muted">טופל על ידי {record.createdByName}</span>
          </Link>
          {onDelete && <DeleteButton record={record} onDelete={onDelete} />}
        </li>
      ))}
    </ul>
  )
}

function DeleteButton({ record, onDelete }: { record: ServiceRecordListItem } & Required<Pick<ServiceListProps, 'onDelete'>>) {
  return (
    <button
      type="button"
      className="button button--danger-quiet"
      aria-label={`מחיקת טיפול, רכב ${record.licensePlate}`}
      onClick={() => onDelete(record)}
    >
      מחיקת טיפול
    </button>
  )
}
