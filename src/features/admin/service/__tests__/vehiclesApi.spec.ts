import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '@/api'
import * as vehiclesApi from '../vehiclesApi'
import { axiosResponse } from '@/shared/test/helpers'
import type { VehicleListItem } from '../../types/vehicle'

/**
 * (U-1a) Service de gestion de vehiculos. El SERVICE es el sujeto bajo prueba: se
 * mockea el cliente HTTP (`@/api`), como en generatorsApi.spec.ts.
 *
 * Contrato del back: GET /api/v1/vehicles -> { data: [ { uuid, plate, brand, model,
 * year, vehicle_type, max_capacity_kg, status } ] } (VehicleResource::collection).
 * El service desempaqueta `data.data` y devuelve el array. NO toca el header
 * X-Operator-Id (lo inyecta el interceptor; vehicles NO esta whitelisteado).
 */
vi.mock('@/api', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

const vehiclesFixture: { data: VehicleListItem[] } = {
  data: [
    {
      uuid: 'v-1',
      plate: 'AA101BC',
      brand: 'Mercedes-Benz',
      model: 'Atego 1726',
      year: 2021,
      vehicle_type: 'truck_large',
      max_capacity_kg: '4500.00',
      status: 'active',
    },
    {
      uuid: 'v-2',
      plate: 'AA105BG',
      brand: 'Scania',
      model: 'P 280',
      year: 2019,
      vehicle_type: 'truck_large',
      max_capacity_kg: '5000.00',
      status: 'in_maintenance',
    },
  ],
}

describe('vehiclesApi.listVehicles', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hace GET /api/v1/vehicles', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(vehiclesFixture))

    await vehiclesApi.listVehicles()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/vehicles')
  })

  it('desempaqueta response.data.data y devuelve el array de VehicleListItem', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(vehiclesFixture))

    const result = await vehiclesApi.listVehicles()

    expect(result).toEqual(vehiclesFixture.data)
  })
})
