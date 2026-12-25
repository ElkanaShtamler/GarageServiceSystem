import { useState, type FormEvent } from 'react'
import { ApiError, getErrorMessage } from '../api/client'
import type { VehicleInfo } from '../api/types'
import { lookupVehicle } from '../api/vehicles'
import { isValidPlate, normalizePlate } from '../utils/licensePlate'
import { TextField } from './Field'
import { ManualEntryBadge } from './ManualEntryBadge'
import { PlateBadge } from './PlateBadge'
import { Spinner } from './Spinner'
import { VehicleHistory } from './VehicleHistory'
import { VehicleSummary } from './VehicleSummary'

/** The vehicle part of a new service record. The year is text because it can come from an input. */
export interface SelectedVehicle {
  licensePlate: string
  manufacturer: string
  model: string
  year: string
  color: string
  fuelType: string
  trim: string
  isManuallyEntered: boolean
}

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; vehicle: VehicleInfo }
  | { status: 'failed'; message: string; allowManual: boolean }
  | { status: 'manual' }

interface VehicleStepProps {
  vehicle: SelectedVehicle | null
  errors: { licensePlate?: string; manufacturer?: string; model?: string; year?: string }
  disabled: boolean
  onChange: (vehicle: SelectedVehicle | null) => void
}

const INCOMPLETE_VEHICLE = 'הרכב נמצא, אך חסרים במאגר פרטים שנדרשים לקליטה (יצרן, דגם או שנת ייצור)'

/** Statuses the API returns when the registry itself failed or timed out. Only these allow manual entry. */
const REGISTRY_UNAVAILABLE = [502, 504]

const fromRegistry = (info: VehicleInfo): SelectedVehicle => ({
  licensePlate: info.licensePlate,
  manufacturer: info.manufacturer ?? '',
  model: info.model ?? '',
  year: info.year?.toString() ?? '',
  color: info.color ?? '',
  fuelType: info.fuelType ?? '',
  trim: info.trim ?? '',
  isManuallyEntered: false,
})

const emptyManual = (licensePlate: string): SelectedVehicle => ({
  licensePlate,
  manufacturer: '',
  model: '',
  year: '',
  color: '',
  fuelType: '',
  trim: '',
  isManuallyEntered: true,
})

/** Finds the vehicle in the registry. Manual entry is offered only when the registry is unavailable. */
export function VehicleStep({ vehicle, errors, disabled, onChange }: VehicleStepProps) {
  const [plate, setPlate] = useState('')
  const [lookup, setLookup] = useState<Lookup>({ status: 'idle' })
  const loading = lookup.status === 'loading'

  function handlePlateChange(value: string) {
    setPlate(value)
    // Details that belong to another plate must not be saved.
    setLookup({ status: 'idle' })
    onChange(null)
  }

  async function handleSearch(event: FormEvent) {
    event.preventDefault()
    const licensePlate = normalizePlate(plate)
    onChange(null)
    if (!isValidPlate(licensePlate)) {
      setLookup({ status: 'failed', message: 'מספר רישוי חייב להכיל 7 או 8 ספרות בלבד', allowManual: false })
      return
    }

    setLookup({ status: 'loading' })
    try {
      const info = await lookupVehicle(licensePlate)
      if (!info.manufacturer || !info.model || !info.year) {
        setLookup({ status: 'failed', message: INCOMPLETE_VEHICLE, allowManual: false })
        return
      }
      onChange(fromRegistry(info))
      setLookup({ status: 'found', vehicle: info })
    } catch (reason) {
      const allowManual = reason instanceof ApiError && REGISTRY_UNAVAILABLE.includes(reason.status)
      setLookup({ status: 'failed', message: getErrorMessage(reason), allowManual })
    }
  }

  function handleManual() {
    onChange(emptyManual(normalizePlate(plate)))
    setLookup({ status: 'manual' })
  }

  return (
    <>
      <form className="lookup" onSubmit={handleSearch} noValidate>
        <TextField
          label="מספר רישוי"
          inputMode="numeric"
          autoComplete="off"
          dir="ltr"
          className="lookup__input"
          placeholder="123-45-678"
          maxLength={12}
          value={plate}
          disabled={loading || disabled}
          error={errors.licensePlate}
          onChange={(event) => handlePlateChange(event.target.value)}
        />
        <button type="submit" className="button button--primary" disabled={loading || disabled}>
          חפש רכב
        </button>
      </form>

      {loading && <Spinner label="מחפש במאגר משרד התחבורה..." />}
      {lookup.status === 'found' && (
        <>
          <VehicleSummary vehicle={lookup.vehicle} />
          <VehicleHistory licensePlate={lookup.vehicle.licensePlate} />
        </>
      )}
      {lookup.status === 'failed' && (
        <div className="alert alert--error" role="alert">
          <p>{lookup.message}</p>
          {lookup.allowManual && (
            <button type="button" className="button button--secondary" onClick={handleManual}>
              הזנה ידנית
            </button>
          )}
        </div>
      )}
      {lookup.status === 'manual' && vehicle && (
        <section className="vehicle" aria-label="הזנת פרטי הרכב">
          <header className="vehicle__header">
            <PlateBadge plate={vehicle.licensePlate} large />
            <ManualEntryBadge />
          </header>
          <p className="hint">המאגר אינו זמין כרגע. יש להזין את הפרטים לפי רישיון הרכב.</p>
          <ManualFields vehicle={vehicle} errors={errors} disabled={disabled} onChange={onChange} />
        </section>
      )}
    </>
  )
}

function ManualFields({ vehicle, errors, disabled, onChange }: VehicleStepProps & { vehicle: SelectedVehicle }) {
  const field = (name: Exclude<keyof SelectedVehicle, 'isManuallyEntered'>, maxLength: number) => ({
    maxLength,
    disabled,
    value: vehicle[name],
    onChange: (event: { target: { value: string } }) => onChange({ ...vehicle, [name]: event.target.value }),
  })
  return (
    <div className="field-grid">
      <TextField label="יצרן" error={errors.manufacturer} {...field('manufacturer', 50)} />
      <TextField label="דגם" error={errors.model} {...field('model', 50)} />
      <TextField label="שנת ייצור" error={errors.year} inputMode="numeric" {...field('year', 4)} />
      <TextField label="צבע (לא חובה)" {...field('color', 30)} />
      <TextField label="סוג דלק (לא חובה)" {...field('fuelType', 30)} />
      <TextField label="רמת גימור (לא חובה)" {...field('trim', 50)} />
    </div>
  )
}
