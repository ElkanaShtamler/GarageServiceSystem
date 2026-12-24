import { Link, useNavigate } from 'react-router'
import type { ServiceRecordListItem } from '../api/types'
import { formatDate } from '../utils/dates'
import { PlateBadge } from './PlateBadge'

const vehicleName = (record: ServiceRecordListItem) => `${record.manufacturer} ${record.model}`

/** A table on desktop and cards on mobile. CSS shows only one of them. */
export function ServiceList({ records }: { records: ServiceRecordListItem[] }) {
  return (
    <>
      <ServiceTable records={records} />
      <ServiceCards records={records} />
    </>
  )
}

function ServiceTable({ records }: { records: ServiceRecordListItem[] }) {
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
            </td>
            <td>
              <span className="clamp">{record.faultDescription}</span>
            </td>
            <td>{record.createdByName}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ServiceCards({ records }: { records: ServiceRecordListItem[] }) {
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
            <span className="clamp">{record.faultDescription}</span>
            <span className="muted">טופל על ידי {record.createdByName}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
