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

export const getService = (id: number, signal?: AbortSignal) =>
  request<ServiceRecordDetails>(`/services/${id}`, { signal })

export const createService = (body: CreateServiceRecordRequest) =>
  request<ServiceRecordDetails>('/services', { method: 'POST', body })

export const deleteService = (id: number) => request<void>(`/services/${id}`, { method: 'DELETE' })
