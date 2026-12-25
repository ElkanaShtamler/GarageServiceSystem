import { normalizePlate } from '../utils/licensePlate'
import { request } from './client'
import type {
  CreateServiceRecordRequest,
  ServiceFilters,
  ServiceRecordDetails,
  ServiceRecordListItem,
} from './types'

export function getServices(filters?: ServiceFilters, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (filters?.licensePlate.trim()) params.set('licensePlate', normalizePlate(filters.licensePlate))
  if (filters?.manufacturer.trim()) params.set('manufacturer', filters.manufacturer.trim())
  if (filters?.fault.trim()) params.set('fault', filters.fault.trim())
  return request<ServiceRecordListItem[]>(`/services?${params}`, { signal })
}

/** All records of one vehicle, newest first. */
export async function getVehicleHistory(licensePlate: string, signal?: AbortSignal) {
  const records = await getServices({ licensePlate, manufacturer: '', fault: '' }, signal)
  // The API filter also matches part of a plate: 1122334 finds 11223344, which is another vehicle.
  return records.filter((record) => record.licensePlate === licensePlate)
}

export const getService = (id: number, signal?: AbortSignal) =>
  request<ServiceRecordDetails>(`/services/${id}`, { signal })

export const createService = (body: CreateServiceRecordRequest) =>
  request<ServiceRecordDetails>('/services', { method: 'POST', body })

export const deleteService = (id: number) => request<void>(`/services/${id}`, { method: 'DELETE' })
