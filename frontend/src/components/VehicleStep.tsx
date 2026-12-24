import { useState, type FormEvent } from 'react'
import { ApiError, getErrorMessage } from '../api/client'
import type { VehicleInfo } from '../api/types'
import { lookupVehicle } from '../api/vehicles'
import { isValidPlate, normalizePlate } from '../utils/licensePlate'
import { TextField } from './Field'
import { PlateBadge } from './PlateBadge'
import { Spinner } from './Spinner'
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
}

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'found'; vehicle: VehicleInfo }
  | { status: 'failed'; message: string; allowManual: boolean }
  | { status: 'manual'; message: string }

interface VehicleStepProps {
  vehicle: SelectedVehicle | null
  errors: { vehicle?: string; licensePlate?: string; manufacturer?: string; model?: string; year?: string }
  disabled: boolean
  onChange: (vehicle: SelectedVehicle | null) => void
}

const toSelected = (licensePlate: string, info?: VehicleInfo): SelectedVehicle => ({
  licensePlate,
  manufacturer: info?.manufacturer ?? '',
  model: info?.model ?? '',
  year: info?.year?.toString() ?? '',
  color: info?.color ?? '',
  fuelType: info?.fuelType ?? '',
  trim: info?.trim ?? '',
})

/** Finds the vehicle in the registry, and falls back to manual entry when the registry cannot help. */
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
      const complete = info.manufacturer && info.model && info.year
      onChange(toSelected(licensePlate, info))
      setLookup(
        complete
          ? { status: 'found', vehicle: info }
          : { status: 'manual', message: 'חלק מפרטי הרכב חסרים במאגר. יש להשלים אותם.' },
      )
    } catch (reason) {
      const allowManual = !(reason instanceof ApiError && reason.status === 400)
      setLookup({ status: 'failed', message: getErrorMessage(reason), allowManual })
    }
  }

  function handleManual() {
    onChange(toSelected(normalizePlate(plate)))
    setLookup({ status: 'manual', message: 'יש להזין את פרטי הרכב.' })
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
          error={errors.vehicle ?? errors.licensePlate}
          onChange={(event) => handlePlateChange(event.target.value)}
        />
        <button type="submit" className="button button--primary" disabled={loading || disabled}>
          חפש רכב
        </button>
      </form>

      {loading && <Spinner label="מחפש במאגר משרד התחבורה..." />}
      {lookup.status === 'found' && <VehicleSummary vehicle={lookup.vehicle} />}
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
            <span className="hint">{lookup.message}</span>
          </header>
          <ManualFields vehicle={vehicle} errors={errors} disabled={disabled} onChange={onChange} />
        </section>
      )}
    </>
  )
}

function ManualFields({ vehicle, errors, disabled, onChange }: VehicleStepProps & { vehicle: SelectedVehicle }) {
  const field = (name: keyof SelectedVehicle, maxLength: number) => ({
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
