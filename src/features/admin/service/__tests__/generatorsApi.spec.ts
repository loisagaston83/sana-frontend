import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '@/api'
import * as generatorsApi from '../generatorsApi'
import { axiosResponse } from '@/shared/test/helpers'
import type { GeneratorListItem } from '../../types/generator'

/**
 * (U-1a) Service de gestion de generadores. El SERVICE es el sujeto bajo prueba:
 * se mockea el cliente HTTP (`@/api`), como en usersApi.spec.ts.
 *
 * Contrato del back: GET /api/v1/generators -> { data: [ { uuid, business_name,
 * cuit, category, size, sector, status } ] } (GeneratorResource::collection). El
 * service desempaqueta `data.data` y devuelve el array. NO toca el header
 * X-Operator-Id (lo inyecta el interceptor; generators NO esta whitelisteado).
 */
vi.mock('@/api', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

const generatorsFixture: { data: GeneratorListItem[] } = {
  data: [
    {
      uuid: 'g-1',
      business_name: 'Hospital General San Martin',
      cuit: '30-72000001-1',
      category: 'hospital',
      size: 'large',
      sector: 'public',
      status: 'active',
    },
    {
      uuid: 'g-2',
      business_name: 'Clinica Modelo del Sur',
      cuit: '30-72000002-2',
      category: 'clinic',
      size: 'medium',
      sector: 'private',
      status: 'prospect',
    },
  ],
}

describe('generatorsApi.listGenerators', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hace GET /api/v1/generators', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(generatorsFixture))

    await generatorsApi.listGenerators()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/generators')
  })

  it('desempaqueta response.data.data y devuelve el array de GeneratorListItem', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(generatorsFixture))

    const result = await generatorsApi.listGenerators()

    expect(result).toEqual(generatorsFixture.data)
  })
})
