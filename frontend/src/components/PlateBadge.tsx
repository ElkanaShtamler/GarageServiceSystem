import { formatPlate } from '../utils/licensePlate'

/** The license plate, drawn like an Israeli plate. */
export function PlateBadge({ plate, large = false }: { plate: string; large?: boolean }) {
  return (
    <span className={large ? 'plate plate--large' : 'plate'} dir="ltr">
      {formatPlate(plate)}
    </span>
  )
}
