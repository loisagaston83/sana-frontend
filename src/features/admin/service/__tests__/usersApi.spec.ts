import { describe, it, expect, beforeEach, vi } from 'vitest'
import { apiClient } from '@/api'
import * as usersApi from '../usersApi'
import { axiosResponse } from '@/shared/test/helpers'
import type { UserListItem } from '../../types/user'

/**
 * (U-1a) Service de gestion de usuarios. El SERVICE es el sujeto bajo prueba:
 * se mockea el cliente HTTP (`@/api`), como en authApi.spec.ts.
 *
 * Contrato del back: GET /api/v1/users -> { data: [ {uuid,name,email,status} ] }
 * (UserManagementResource::collection). El service desempaqueta `data.data` y
 * devuelve el array. NO toca el header X-Operator-Id (lo inyecta el interceptor).
 */
vi.mock('@/api', () => ({
  apiClient: { get: vi.fn(), post: vi.fn() },
}))

const usersFixture: { data: UserListItem[] } = {
  data: [
    { uuid: 'u-1', name: 'Ana Operadora', email: 'ana@sana.test', status: 'active' },
    { uuid: 'u-2', name: 'Beto Pendiente', email: 'beto@sana.test', status: 'pending_activation' },
  ],
}

describe('usersApi.listUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('hace GET /api/v1/users', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(usersFixture))

    await usersApi.listUsers()

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/users')
  })

  it('desempaqueta response.data.data y devuelve el array de UserListItem', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(axiosResponse(usersFixture))

    const result = await usersApi.listUsers()

    expect(result).toEqual(usersFixture.data)
  })
})
