import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '@/api'
import * as authApi from '../authApi'
import { axiosResponse } from '@/shared/test/helpers'
import type { MeResponse, MeContextResponse } from '../../types/me'

/**
 * RED del service de identidad (SANA-1, T004). GREEN en T007.
 *
 * Aca el SERVICE es el sujeto bajo prueba, asi que se mockea el cliente HTTP
 * (`@/api`) — a diferencia de useAuthStore.spec.ts, que mockea el service.
 * Estos tests DEBEN FALLAR hasta que T007 implemente `me()` y `meContext()`
 * en authApi.ts (hoy no existen): la causa del rojo es "no es una funcion".
 *
 * Contrato del back (spec §8): GET /me devuelve CON envelope `data`; el service
 * desempaqueta y devuelve la identidad. GET /me/context es PLANO (sin envelope).
 */
vi.mock('@/api', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

const meFixture: MeResponse = {
  data: {
    id: 1,
    name: 'Ana Operadora',
    email: 'ana@sana.test',
    operators: [{ id: 10, uuid: 'op-uuid-10', name: 'Operador Uno' }],
  },
}

const contextFixture: MeContextResponse = {
  roles: ['Administrativo'],
  permissions: ['user.view', 'manifest.create'],
}

describe('authApi.me', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hace GET /api/v1/me y devuelve la identidad desempaquetada de `data`', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse<MeResponse>(meFixture))

    const result = await authApi.me()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/me')
    expect(result).toEqual(meFixture.data)
  })
})

describe('authApi.meContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hace GET /api/v1/me/context y devuelve { roles, permissions } (plano)', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse<MeContextResponse>(contextFixture))

    const result = await authApi.meContext()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/me/context')
    expect(result).toEqual(contextFixture)
  })
})
