import { useState } from 'react'
import { Link } from 'react-router'
import type { ServiceRecordDetails } from '../api/types'
import { IntakeForm } from '../components/IntakeForm'
import { PlateBadge } from '../components/PlateBadge'

export function IntakePage() {
  const [saved, setSaved] = useState<ServiceRecordDetails | null>(null)

  return (
    <div className="intake">
      <h1>קליטת רכב חדש</h1>
      {saved ? (
        <section className="card success" role="status">
          <span className="success__icon" aria-hidden="true">
            ✓
          </span>
          <h2>הטיפול נשמר בהצלחה</h2>
          <PlateBadge plate={saved.licensePlate} large />
          <div className="success__actions">
            <Link to={`/dashboard/${saved.id}`} className="button button--primary">
              צפייה בטיפול
            </Link>
            <Link to="/dashboard" className="button button--secondary">
              מעבר לדשבורד
            </Link>
            <button type="button" className="button button--secondary" onClick={() => setSaved(null)}>
              קליטת רכב נוסף
            </button>
          </div>
        </section>
      ) : (
        <IntakeForm onSaved={setSaved} />
      )}
    </div>
  )
}
