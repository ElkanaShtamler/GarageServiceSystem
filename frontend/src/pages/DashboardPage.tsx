import { useMemo, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { getServices } from '../api/services'
import type { ServiceFilters, ServiceRecordListItem } from '../api/types'
import { ErrorState } from '../components/ErrorState'
import { TextField } from '../components/Field'
import { ServiceList } from '../components/ServiceList'
import { Spinner } from '../components/Spinner'
import { useAsync } from '../hooks/useAsync'
import { useDebounced } from '../hooks/useDebounced'
import { isThisMonth } from '../utils/dates'

const NO_FILTERS: ServiceFilters = { licensePlate: '', manufacturer: '', fault: '' }

const loadAll = (signal: AbortSignal) => getServices(undefined, signal)

const hasFilters = (filters: ServiceFilters) => Object.values(filters).some((value) => value.trim() !== '')

export function DashboardPage() {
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

  const setFilter = (name: keyof ServiceFilters, value: string) =>
    setFilters((current) => ({ ...current, [name]: value }))

  return (
    <>
      <div className="page__header">
        <h1>דשבורד מנהל</h1>
        <Link to="/intake" className="button button--primary">
          קליטת רכב חדש
        </Link>
      </div>

      <Kpis records={all.data} />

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
          <button
            type="button"
            className="button button--secondary"
            disabled={!hasFilters(filters)}
            onClick={() => setFilters(NO_FILTERS)}
          >
            נקה סינון
          </button>
        </div>

        {list.loading && <Spinner label="טוען טיפולים..." />}
        {list.error && <ErrorState message={list.error} onRetry={list.retry} />}
        {!list.loading && list.data && list.data.length > 0 && <ServiceList records={list.data} />}
        {!list.loading && list.data?.length === 0 && (
          <p className="empty">{isFiltered ? 'לא נמצאו טיפולים שמתאימים לחיפוש' : 'עדיין לא נקלטו טיפולים'}</p>
        )}
      </section>

      {/* The record details dialog, when the URL is /dashboard/:id */}
      <Outlet />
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
