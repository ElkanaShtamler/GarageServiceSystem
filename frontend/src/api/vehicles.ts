import { request } from './client'
import type { VehicleInfo } from './types'

export const lookupVehicle = (licensePlate: string) =>
  request<VehicleInfo>(`/vehicles/${encodeURIComponent(licensePlate)}`)
