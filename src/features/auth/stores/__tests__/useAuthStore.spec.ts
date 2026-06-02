import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../useAuthStore'
import * as authApi from '../../service/authApi'
import type { User } from '../../types/user'

/**
 * Tests del store de auth. Se mockea el SERVICE (authApi), no axios:
 * el store se prueba contra los wrappers, no contra el cliente HTTP real.
 * El invariante crítico es csrf→login→set-user, y que un fallo deje al
 * usuario en estado guest (this.user === null). vi.mock se hoistea al tope.
 */
vi.mock('../../service/authApi', () => ({
  getCsrfCookie: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}))

const userFixture: User = {
  uuid: 'usr-abc-123',
  name: 'Ana Operadora',
  email: 'ana@sana.test',
  status: 'active',
  operators_count: 1,
}

const credentials = { email: 'ana@sana.test', password: 'secret123' }

describe('useAuthStore.login', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('happy: dispara csrf, llama login y setea this.user con el User devuelto', async () => {
    vi.mocked(authApi.getCsrfCookie).mockResolvedValue(undefined)
    vi.mocked(authApi.login).mockResolvedValue(userFixture)

    const store = useAuthStore()
    await store.login(credentials)

    expect(authApi.getCsrfCookie).toHaveBeenCalledOnce()
    expect(authApi.login).toHaveBeenCalledWith(credentials)
    expect(store.user).toEqual(userFixture)
    expect(store.isAuthenticated).toBe(true)
  })

  it('orden: getCsrfCookie se llama ANTES que authApi.login (invariante csrf→login)', async () => {
    vi.mocked(authApi.getCsrfCookie).mockResolvedValue(undefined)
    vi.mocked(authApi.login).mockResolvedValue(userFixture)

    const store = useAuthStore()
    await store.login(credentials)

    const csrfOrder = vi.mocked(authApi.getCsrfCookie).mock.invocationCallOrder[0]
    const loginOrder = vi.mocked(authApi.login).mock.invocationCallOrder[0]
    expect(csrfOrder).toBeDefined()
    expect(loginOrder).toBeDefined()
    expect(csrfOrder).toBeLessThan(loginOrder as number)
  })

  it('falla en authApi.login: re-lanza el error y this.user queda null (guest)', async () => {
    vi.mocked(authApi.getCsrfCookie).mockResolvedValue(undefined)
    vi.mocked(authApi.login).mockRejectedValue(new Error('Credenciales inválidas'))

    const store = useAuthStore()
    await expect(store.login(credentials)).rejects.toThrow('Credenciales inválidas')

    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  it('falla en getCsrfCookie: no llama authApi.login y this.user queda null', async () => {
    vi.mocked(authApi.getCsrfCookie).mockRejectedValue(new Error('CSRF cookie falló'))

    const store = useAuthStore()
    await expect(store.login(credentials)).rejects.toThrow('CSRF cookie falló')

    expect(authApi.login).not.toHaveBeenCalled()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })
})

describe('useAuthStore.logout', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('happy: llama authApi.logout y deja this.user en null (guest)', async () => {
    vi.mocked(authApi.logout).mockResolvedValue(undefined)

    const store = useAuthStore()
    store.user = userFixture // estado autenticado de partida (set directo, más simple que componer login)
    expect(store.isAuthenticated).toBe(true)

    await store.logout()

    expect(authApi.logout).toHaveBeenCalledOnce()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  it('best-effort (D4): si authApi.logout RECHAZA, NO re-lanza y this.user queda null igual', async () => {
    vi.mocked(authApi.logout).mockRejectedValue(new Error('500 server error'))

    const store = useAuthStore()
    store.user = userFixture
    expect(store.isAuthenticated).toBe(true)

    // A diferencia de login, logout NO re-lanza: resuelve sin throw (best-effort).
    await expect(store.logout()).resolves.toBeUndefined()

    expect(authApi.logout).toHaveBeenCalledOnce()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })
})
