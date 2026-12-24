import type { VehicleInfo } from '../api/types'
import { formatDay, isPastDay } from '../utils/dates'
import { DetailsList } from './DetailsList'
import { PlateBadge } from './PlateBadge'

/** Vehicle details as received from the Ministry of Transport registry. */
export function VehicleSummary({ vehicle }: { vehicle: VehicleInfo }) {
  return (
    <section className="vehicle" aria-label="פרטי הרכב">
      <header className="vehicle__header">
        <PlateBadge plate={vehicle.licensePlate} large />
        {vehicle.validUntil && <TestStatus validUntil={vehicle.validUntil} />}
      </header>
      <DetailsList
        items={[
          ['יצרן', vehicle.manufacturer],
          ['דגם', vehicle.model],
          ['שנת ייצור', vehicle.year],
          ['צבע', vehicle.color],
          ['סוג דלק', vehicle.fuelType],
          ['רמת גימור', vehicle.trim],
          ['טסט אחרון', vehicle.lastTestDate && formatDay(vehicle.lastTestDate)],
          ['רישיון בתוקף עד', vehicle.validUntil && formatDay(vehicle.validUntil)],
        ]}
      />
    </section>
  )
}

function TestStatus({ validUntil }: { validUntil: string }) {
  return isPastDay(validUntil) ? (
    <span className="status status--error">רישיון הרכב פג תוקף</span>
  ) : (
    <span className="status status--success">רישיון הרכב בתוקף</span>
  )
}
