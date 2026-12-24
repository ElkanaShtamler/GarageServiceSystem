import type { ReactNode } from 'react'

/** Label and value pairs. Empty values are shown as a dash. */
export function DetailsList({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl className="details">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ? <bdi>{value}</bdi> : '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
