import { useMemo, useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router'
import { getServices } from '../api/services'
import type { ServiceFilters, ServiceRecordListItem } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { DeleteServiceDialog } from '../components/DeleteServiceDialog'
import { ErrorState } from '../components/ErrorState'
import { TextField } from '../components/Field'
import { ManufacturerChart } from '../components/ManufacturerChart'
import { ServiceList } from '../components/ServiceList'
import { Spinner } from '../components/Spinner'
import { useAsync } from '../hooks/useAsync'
import { useDebounced } from '../hooks/useDebounced'
import { isThisMonth } from '../utils/dates'
import { exportServices } from '../utils/exportServices'
import { formatPlate } from '../utils/licensePlate'

const NO_FILTERS: ServiceFilters = { licensePlate: '', manufacturer: '', fault: '' }

const loadAll = (signal: AbortSignal) => getServices(undefined, signal)

const hasFilters = (filters: ServiceFilters) => Object.values(filters).some((value) => value.trim() !== '')

/** Shared with the details dialog, which is a child route of the dashboard. */
export interface DashboardContext {
  /** Asks for confirmation and deletes. Undefined when the user is not allowed to delete. */
  onDelete?: (record: ServiceRecordListItem) => void
}

export function DashboardPage() {
  const { isManager } = useAuth()
  const navigate = useNavigate()
  const [recordToDelete, setRecordToDelete] = useState<ServiceRecordListItem | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [filters, setFilters] = useState(NO_FILTERS)
  const appliedFilters = useDebounced(filters, 300)
  const isFiltered = hasFilters(appliedFilters)

  // The KPI cards always describe all records, so the search is a separate request.
  const all = useAsync(loadAll)
  const search = useAsync(
    useMemo(
      () => (hasFilters(appliedFilters) ? (signal: AbortSignal) => getServices(appliedFilters, signal) : null),
      [appliedFilters],
    ),
  )
  const list = isFiltered ? search : all
  const visibleRecords = list.loading ? null : list.data

  const onDelete = isManager
    ? (record: ServiceRecordListItem) => {
        setNotice(null)
        setRecordToDelete(record)
      }
    : undefined

  function refresh() {
    all.retry()
    search.retry()
  }

  function handleDeleted(record: ServiceRecordListItem) {
    setRecordToDelete(null)
    setNotice(`הטיפול ברכב ${formatPlate(record.licensePlate)} נמחק בהצלחה`)
    refresh()
    // Closes the details dialog if it is open. Its URL no longer exists, so it is replaced in the history.
    navigate('/dashboard', { replace: true })
  }

  const setFilter = (name: keyof ServiceFilters, value: string) =>
    setFilters((current) => ({ ...current, [name]: value }))

  return (
    <>
      <div className="page__header">
        <h1>{isManager ? 'דשבורד מנהל' : 'דשבורד טכנאי'}</h1>
        <Link to="/intake" className="button button--primary">
          קליטת רכב חדש
        </Link>
      </div>

      {notice && (
        <div className="alert alert--success" role="status">
          {notice}
          <button type="button" className="button button--secondary" onClick={() => setNotice(null)}>
            הבנתי
          </button>
        </div>
      )}

      <Kpis records={all.data} />

      <ManufacturerChart
        // While a search is running, keep showing the previous data instead of flashing an empty chart.
        records={list.loading ? (list.data ?? all.data) : list.data}
        allRecords={all.data}
        isFiltered={isFiltered}
        loading={list.loading}
      />

      <section className="card" aria-label="רשימת טיפולים">
        <div className="filters" role="search">
          <TextField
            label="מספר רישוי"
            inputMode="numeric"
            maxLength={12}
            value={filters.licensePlate}
            onChange={(event) => setFilter('licensePlate', event.target.value)}
          />
          <TextField
            label="יצרן"
            maxLength={50}
            value={filters.manufacturer}
            onChange={(event) => setFilter('manufacturer', event.target.value)}
          />
          <TextField
            label="תיאור תקלה"
            maxLength={100}
            value={filters.fault}
            onChange={(event) => setFilter('fault', event.target.value)}
          />
          <div className="filters__actions">
            <button
              type="button"
              className="button button--secondary"
              disabled={!hasFilters(filters)}
              onClick={() => setFilters(NO_FILTERS)}
            >
              נקה סינון
            </button>
            <button
              type="button"
              className="button button--secondary"
              disabled={!visibleRecords?.length}
              onClick={() => visibleRecords && exportServices(visibleRecords)}
            >
              ייצוא ל-CSV
            </button>
          </div>
        </div>

        {list.loading && <Spinner label="טוען טיפולים..." />}
        {list.error && <ErrorState message={list.error} onRetry={list.retry} />}
        {!list.loading && list.data && list.data.length > 0 && <ServiceList records={list.data} onDelete={onDelete} />}
        {!list.loading && list.data?.length === 0 && (
          <p className="empty">{isFiltered ? 'לא נמצאו טיפולים שמתאימים לחיפוש' : 'עדיין לא נקלטו טיפולים'}</p>
        )}
      </section>

      {/* The record details dialog, when the URL is /dashboard/:id */}
      <Outlet context={{ onDelete } satisfies DashboardContext} />

      {recordToDelete && (
        <DeleteServiceDialog
          record={recordToDelete}
          onDeleted={() => handleDeleted(recordToDelete)}
          onMissing={refresh}
          onClose={() => setRecordToDelete(null)}
        />
      )}
    </>
  )
}

function Kpis({ records }: { records: ServiceRecordListItem[] | null }) {
  const items = [
    ['סך הכול טיפולים', records?.length],
    ['טיפולים החודש', records?.filter((record) => isThisMonth(record.createdAt)).length],
    ['רכבים שונים', records && new Set(records.map((record) => record.licensePlate)).size],
  ]
  return (
    <dl className="kpis">
      {items.map(([label, value]) => (
        <div key={label} className="card kpi">
          <dt>{label}</dt>
          <dd>{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
