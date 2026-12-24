export function Spinner({ label, fullPage = false }: { label: string; fullPage?: boolean }) {
  return (
    <div className={fullPage ? 'loading loading--page' : 'loading'} role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </div>
  )
}
