export interface User {
  id: number
  username: string
  fullName: string
  role: string
}

export interface VehicleInfo {
  licensePlate: string
  manufacturer: string | null
  model: string | null
  year: number | null
  color: string | null
  fuelType: string | null
  trim: string | null
  /** yyyy-MM-dd */
  lastTestDate: string | null
  /** yyyy-MM-dd */
  validUntil: string | null
}

export interface ServiceRecordListItem {
  id: number
  licensePlate: string
  manufacturer: string
  model: string
  year: number
  color: string | null
  fuelType: string | null
  trim: string | null
  faultDescription: string
  treatmentDetails: string
  /** ISO 8601, UTC */
  createdAt: string
  createdByName: string
}

export interface ServiceRecordDetails extends ServiceRecordListItem {
  signatureBase64: string
}

export type CreateServiceRecordRequest = Omit<ServiceRecordDetails, 'id' | 'createdAt' | 'createdByName'>

export interface ServiceFilters {
  licensePlate: string
  manufacturer: string
  fault: string
}
