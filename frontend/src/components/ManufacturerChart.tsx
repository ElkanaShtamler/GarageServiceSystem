import type { ServiceRecordListItem } from '../api/types'

const MAX_BARS = 8

const percentFormat = new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 1 })

interface Bar {
  name: string
  count: number
}

/** Counts records by manufacturer, largest first. When there are too many, the smallest are combined. */
function toBars(records: ServiceRecordListItem[]): Bar[] {
  const counts = new Map<string, number>()
  for (const { manufacturer } of records) counts.set(manufacturer, (counts.get(manufacturer) ?? 0) + 1)
  const bars = [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'he'))
  if (bars.length <= MAX_BARS) return bars

  const others = bars.slice(MAX_BARS - 1)
  const othersCount = others.reduce((sum, bar) => sum + bar.count, 0)
  return [...bars.slice(0, MAX_BARS - 1), { name: `אחרים (${others.length})`, count: othersCount }]
}

interface ManufacturerChartProps {
  /** The records to describe. Null when they are not available. */
  records: ServiceRecordListItem[] | null
  allRecords: ServiceRecordListItem[] | null
  isFiltered: boolean
  loading: boolean
}

/** A bar for each manufacturer in the current list. */
export function ManufacturerChart({ records, allRecords, isFiltered, loading }: ManufacturerChartProps) {
  const bars = toBars(records ?? [])
  const largest = Math.max(...bars.map((bar) => bar.count))
  // Keeps the unfiltered height, so the search fields below do not move while the user is typing.
  const reservedRows = Math.max(toBars(allRecords ?? []).length, 2)

  return (
    <section className="card" aria-labelledby="chart-title" aria-busy={loading}>
      <header className="chart__header">
        <h2 id="chart-title">התפלגות טיפולים לפי יצרן</h2>
        <span className="muted">{isFiltered ? 'לפי הסינון הנוכחי' : 'כל הטיפולים'}</span>
      </header>
      <div className="chart" style={{ minBlockSize: `calc(${reservedRows} * var(--chart-row))` }}>
        {bars.length > 0 && records ? (
          <ul>
            {bars.map(({ name, count }) => (
              <li key={name} className="chart__row">
                <span className="chart__name" title={name}>
                  <bdi>{name}</bdi>
                </span>
                <span aria-hidden="true">
                  <span className="chart__bar" style={{ inlineSize: `${(count / largest) * 100}%` }} />
                </span>
                <span>
                  <strong>{count}</strong> <bdi className="muted">({percentFormat.format(count / records.length)})</bdi>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="chart__empty">{emptyMessage(records, loading)}</p>
        )}
      </div>
    </section>
  )
}

function emptyMessage(records: ServiceRecordListItem[] | null, loading: boolean) {
  if (loading) return 'טוען נתונים...'
  return records ? 'אין טיפולים להצגה' : 'הנתונים אינם זמינים כרגע'
}
