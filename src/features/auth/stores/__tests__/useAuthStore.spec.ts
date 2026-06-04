import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '../useAuthStore'
import { useOperatorStore } from '@/shared/stores/operatorStore'
import * as authApi from '../../service/authApi'
import type { User } from '../../types/user'
import type { MeUser, MeContextResponse } from '../../types/me'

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
  me: vi.fn(),
  meContext: vi.fn(),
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

/**
 * Hidratación post-login (SANA-1, U2). hydrate() orquesta /me → fijar operador
 * (vía operatorStore) → /me/context, en el orden de ADR-0014. El auto-fijado de
 * operador único (FRONT-009, T014) vive DENTRO de hydrate. can/canAny (T013) son
 * la única API de autorización. RED hasta T012/T013/T014: hoy el store solo tiene
 * el stub fetchMe() que lanza; hydrate/can/canAny/operators/roles/permissions NO existen.
 */
const meUnOperador: MeUser = {
  id: 1,
  name: 'Ana',
  email: 'ana@x.com',
  operators: [{ id: 10, uuid: 'op-uuid-10', name: 'Op Uno' }],
}
const meMultiOperador: MeUser = {
  id: 1,
  name: 'Ana',
  email: 'ana@x.com',
  operators: [
    { id: 10, uuid: 'op-uuid-10', name: 'Op Uno' },
    { id: 11, uuid: 'op-uuid-11', name: 'Op Dos' },
  ],
}
const meCeroOperador: MeUser = { id: 1, name: 'Ana', email: 'ana@x.com', operators: [] }
const contextFixture: MeContextResponse = {
  roles: ['admin'],
  permissions: ['user.view', 'user.edit'],
}

describe('useAuthStore.hydrate (T011)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('happy 1 operador: /me puebla user+operators, auto-fija, /me/context puebla roles+permissions', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await store.hydrate()

    // hydrate NO toca user (lo puebla login; D4: User de login != MeUser, id != uuid).
    // hydrate suma operators/roles/permissions.
    expect(store.operators).toEqual(meUnOperador.operators)
    expect(store.roles).toEqual(['admin'])
    expect(store.permissions).toContain('user.view')
  })

  it('orden: me se llama antes de setActive antes de meContext (FRONT-009 fija ANTES del contexto)', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await store.hydrate()

    const meOrder = vi.mocked(authApi.me).mock.invocationCallOrder[0]
    const ctxOrder = vi.mocked(authApi.meContext).mock.invocationCallOrder[0]
    expect(meOrder).toBeDefined()
    expect(ctxOrder).toBeDefined()
    expect(meOrder).toBeLessThan(ctxOrder as number)
    // auto-fijado FRONT-009: el operador único quedó fijado (antes de /me/context).
    expect(useOperatorStore().activeId).toBe('op-uuid-10')
  })

  it('multi-operador: puebla user+operators, activeId null, meContext NO se llama', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meMultiOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await expect(store.hydrate()).resolves.toBeUndefined()

    expect(store.operators).toHaveLength(2)
    expect(useOperatorStore().activeId).toBeNull()
    expect(vi.mocked(authApi.meContext)).not.toHaveBeenCalled()
  })

  it('cero operadores: misma rama que multi (no auto-fija, no contexto, no lanza)', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meCeroOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await expect(store.hydrate()).resolves.toBeUndefined()

    expect(store.operators).toEqual([])
    expect(useOperatorStore().activeId).toBeNull()
    expect(vi.mocked(authApi.meContext)).not.toHaveBeenCalled()
  })

  it('can(p): true si p en permissions, false si no', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await store.hydrate()

    expect(store.can('user.view')).toBe(true)
    expect(store.can('user.delete')).toBe(false)
  })

  it('canAny(ps): true si alguno en permissions', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await store.hydrate()

    expect(store.canAny(['user.delete', 'user.view'])).toBe(true)
    expect(store.canAny(['x.y', 'z.w'])).toBe(false)
  })

  it('nada persistido (Art. III / FRONT-005): localStorage y sessionStorage sin estado de auth', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)

    const store = useAuthStore()
    await store.hydrate()

    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
  })
})

/**
 * Consistencia en cambio de operador y logout (SANA-1, U3 — FRONT-010). reloadContext
 * re-llama /me/context (scopeado al operador activo vía X-Operator-Id) y REEMPLAZA
 * roles/permissions, limpiando el contexto del operador anterior ANTES de la llamada
 * (sin fuga de permisos entre operadores ni siquiera si /me/context falla). clear()/logout
 * dejan el store completamente limpio. RED hasta T017: hoy reloadContext NO existe y clear()
 * solo limpia user.
 */
describe('useAuthStore.reloadContext + limpieza (T015)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('reloadContext: reemplaza roles/permissions con los del nuevo operador', async () => {
    const store = useAuthStore()
    // estado de partida: contexto de un operador anterior
    store.roles = ['gerente']
    store.permissions = ['pickup.view']
    vi.mocked(authApi.meContext).mockResolvedValue({
      roles: ['admin'],
      permissions: ['user.view', 'user.edit'],
    })

    await store.reloadContext()

    expect(store.roles).toEqual(['admin'])
    expect(store.permissions).toEqual(['user.view', 'user.edit'])
    expect(vi.mocked(authApi.meContext)).toHaveBeenCalledTimes(1)
  })

  it('reloadContext fail-safe: si /me/context falla, NO quedan los permisos del operador anterior', async () => {
    const store = useAuthStore()
    store.roles = ['gerente']
    store.permissions = ['pickup.view', 'pickup.edit']
    vi.mocked(authApi.meContext).mockRejectedValue(new Error('network'))

    await expect(store.reloadContext()).rejects.toBeTruthy()

    // CLAVE de seguridad: el contexto viejo se limpió ANTES de la llamada -> no hay fuga entre operadores.
    expect(store.roles).toEqual([])
    expect(store.permissions).toEqual([])
  })

  it('clear(): limpieza TOTAL del estado (no solo user) — cierra la fuga del 401', () => {
    const store = useAuthStore()
    store.user = userFixture
    store.operators = [{ id: 10, uuid: 'op-uuid-10', name: 'Op Uno' }]
    store.roles = ['admin']
    store.permissions = ['user.view']
    store.hydrated = true

    store.clear()

    expect(store.user).toBeNull()
    expect(store.operators).toEqual([])
    expect(store.roles).toEqual([])
    expect(store.permissions).toEqual([])
    expect(store.hydrated).toBe(false)
  })

  it('logout: deja el store completamente limpio (FRONT-010)', async () => {
    vi.mocked(authApi.logout).mockResolvedValue(undefined)
    const store = useAuthStore()
    store.user = userFixture
    store.operators = [{ id: 10, uuid: 'op-uuid-10', name: 'Op Uno' }]
    store.roles = ['admin']
    store.permissions = ['user.view']
    store.hydrated = true

    await store.logout()

    expect(store.user).toBeNull()
    expect(store.operators).toEqual([])
    expect(store.roles).toEqual([])
    expect(store.permissions).toEqual([])
    expect(store.hydrated).toBe(false)
  })
})

/**
 * (T016) Rehidratacion idempotente + identidad tras refresh.
 *
 * Invariante: con cookie valida y store fresco (user = null), hydrate() debe
 * poblar el contexto y dejar la sesion como autenticada, SIN repetir el fetch
 * a /me en una segunda invocacion. Cierra el bounce-a-login en refresh.
 *
 * Estado RED esperado (HEAD 8f8e4f3, antes del par T018):
 *   - idempotencia: hydrate() no tiene early-return -> me() se llama 2 veces (espera 1).
 *   - identidad: isAuthenticated mira solo user -> false con user = null (espera true).
 * GREEN (par T018): if (this.hydrated) return en hydrate() + getter user !== null || hydrated.
 * Opcion 1 intacta: hydrate() NO puebla user (D4: MeUser id-numerico != User uuid).
 */
describe('useAuthStore.hydrate rehidratacion (T016)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('idempotente: dos hydrate seguidos llaman a me una sola vez', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)
    const store = useAuthStore()

    await store.hydrate()
    await store.hydrate() // segundo disparo: con guarda !hydrated no debe re-fetchear

    expect(vi.mocked(authApi.me)).toHaveBeenCalledTimes(1) // hoy: 2 -> RED
  })

  it('identidad: tras hydrate con user nulo, isAuthenticated es true', async () => {
    vi.mocked(authApi.me).mockResolvedValue(meUnOperador)
    vi.mocked(authApi.meContext).mockResolvedValue(contextFixture)
    const store = useAuthStore()

    expect(store.user).toBeNull() // Opcion 1: hydrate no puebla user
    await store.hydrate()

    expect(store.isAuthenticated).toBe(true) // hoy: getter mira solo user -> false -> RED
  })
})
