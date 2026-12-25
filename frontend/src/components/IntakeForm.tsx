import { useState, type FormEvent } from 'react'
import { ApiError, getErrorMessage } from '../api/client'
import { createService } from '../api/services'
import type { CreateServiceRecordRequest, ServiceRecordDetails } from '../api/types'
import { TextAreaField } from './Field'
import { SignaturePad } from './SignaturePad'
import { VehicleStep, type SelectedVehicle } from './VehicleStep'

const MAX_TEXT = 2000

type FormErrors = Partial<Record<keyof CreateServiceRecordRequest, string>>

export function IntakeForm({ onSaved }: { onSaved: (record: ServiceRecordDetails) => void }) {
  const [vehicle, setVehicle] = useState<SelectedVehicle | null>(null)
  const [faultDescription, setFaultDescription] = useState('')
  const [treatmentDetails, setTreatmentDetails] = useState('')
  const [signature, setSignature] = useState<string | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Remove a field's error, and the old submit result, as soon as the user changes that field.
  function clearErrors(...names: (keyof FormErrors)[]) {
    setErrors((current) => ({ ...current, ...Object.fromEntries(names.map((name) => [name, undefined])) }))
    setSubmitError(null)
  }

  function validate(vehicle: SelectedVehicle): FormErrors {
    const found: FormErrors = {}
    if (!vehicle.manufacturer.trim()) found.manufacturer = 'יש להזין יצרן'
    if (!vehicle.model.trim()) found.model = 'יש להזין דגם'
    if (!/^\d{4}$/.test(vehicle.year)) found.year = 'יש להזין שנת ייצור בת 4 ספרות'
    if (!faultDescription.trim()) found.faultDescription = 'יש להזין תיאור תקלה'
    if (!treatmentDetails.trim()) found.treatmentDetails = 'יש להזין את אופן הטיפול'
    if (!signature) found.signatureBase64 = 'יש לחתום לפני השמירה'
    return found
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!vehicle) return
    const found = validate(vehicle)
    setErrors(found)
    if (!signature || Object.keys(found).length > 0) {
      setSubmitError('יש להשלים את השדות החסרים')
      return
    }

    setSubmitError(null)
    setSubmitting(true)
    try {
      onSaved(
        await createService({
          ...vehicle,
          year: Number(vehicle.year),
          faultDescription,
          treatmentDetails,
          signatureBase64: signature,
        }),
      )
    } catch (reason) {
      const fieldErrors = reason instanceof ApiError ? reason.fieldErrors : {}
      setErrors(Object.fromEntries(Object.entries(fieldErrors).map(([name, messages]) => [name, messages[0]])))
      // Repeat the field messages here, because registry details have no input to show them next to.
      const messages = Object.values(fieldErrors).flat()
      setSubmitError([getErrorMessage(reason), ...messages].join('. '))
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="card step">
        <h2>
          <span className="step__number">1</span>פרטי הרכב
        </h2>
        <VehicleStep
          vehicle={vehicle}
          errors={errors}
          disabled={submitting}
          onChange={(next) => {
            setVehicle(next)
            clearErrors('licensePlate', 'manufacturer', 'model', 'year')
          }}
        />
      </section>

      <form onSubmit={handleSubmit} noValidate>
        {!vehicle && <p className="hint">יש לאתר את הרכב בשלב 1 כדי להמשיך</p>}
        {/* Locked until there is a vehicle, so a plate that was not found cannot be saved. */}
        <fieldset className="steps" disabled={!vehicle || submitting}>
          <section className="card step">
            <h2>
              <span className="step__number">2</span>תקלה וטיפול
            </h2>
            <TextAreaField
              label="תיאור התקלה"
              maxLength={MAX_TEXT}
              value={faultDescription}
              error={errors.faultDescription}
              onChange={(event) => {
                setFaultDescription(event.target.value)
                clearErrors('faultDescription')
              }}
            />
            <TextAreaField
              label="אופן הטיפול"
              maxLength={MAX_TEXT}
              value={treatmentDetails}
              error={errors.treatmentDetails}
              onChange={(event) => {
                setTreatmentDetails(event.target.value)
                clearErrors('treatmentDetails')
              }}
            />
          </section>

          <section className="card step">
            <h2>
              <span className="step__number">3</span>חתימת הלקוח
            </h2>
            <SignaturePad
              signed={signature !== null}
              error={errors.signatureBase64}
              onChange={(next) => {
                setSignature(next)
                clearErrors('signatureBase64')
              }}
            />
          </section>

          {submitError && (
            <p className="alert alert--error" role="alert">
              {submitError}
            </p>
          )}
          <button type="submit" className="button button--primary button--wide">
            {submitting && <span className="spinner" aria-hidden="true" />}
            {submitting ? 'שומר...' : 'שמירת הטיפול'}
          </button>
        </fieldset>
      </form>
    </>
  )
}
