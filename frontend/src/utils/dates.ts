const dateFormat = new Intl.DateTimeFormat('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('he-IL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export const formatDate = (iso: string) => dateFormat.format(new Date(iso))

export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso))

/** Parses yyyy-MM-dd as a local day. `new Date(text)` would read it as UTC and could shift the day. */
export function parseDay(day: string): Date {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date)
}

export const formatDay = (day: string) => dateFormat.format(parseDay(day))

export function isPastDay(day: string): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return parseDay(day) < today
}

export function isThisMonth(iso: string): boolean {
  const date = new Date(iso)
  const now = new Date()
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
}
