import type { ServiceRecordListItem } from '../api/types'
import { downloadCsv, toCsv } from './csv'
import { toIsoDay } from './dates'
import { formatPlate } from './licensePlate'

const HEADERS = ['תאריך', 'מספר רישוי', 'יצרן', 'דגם', 'שנת ייצור', 'תקלה', 'אופן הטיפול', 'טכנאי', 'הוזן ידנית']

export function exportServices(records: ServiceRecordListItem[]) {
  const rows = records.map((record) => [
    toIsoDay(new Date(record.createdAt)),
    // With hyphens, so Excel keeps it as text and does not drop a leading zero.
    formatPlate(record.licensePlate),
    record.manufacturer,
    record.model,
    record.year,
    record.faultDescription,
    record.treatmentDetails,
    record.createdByName,
    record.isManuallyEntered ? 'כן' : 'לא',
  ])
  downloadCsv(`garage-services-${toIsoDay(new Date())}.csv`, toCsv([HEADERS, ...rows]))
}
