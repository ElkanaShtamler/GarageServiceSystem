type Cell = string | number

/** Excel runs a cell that starts with one of these as a formula. A leading ' makes it plain text. */
const FORMULA_START = /^[=+\-@\t\r]/

function toCell(value: Cell): string {
  const text = String(value)
  const safe = FORMULA_START.test(text) ? `'${text}` : text
  // RFC 4180: quote a cell that contains a comma, a quote or a line break, and double its quotes.
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

/** Starts with a BOM, so Excel reads the file as UTF-8 and shows Hebrew correctly. */
export const toCsv = (rows: Cell[][]): string =>
  '\uFEFF' + rows.map((row) => row.map(toCell).join(',') + '\r\n').join('')

export function downloadCsv(fileName: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start the download only after this function returns.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
