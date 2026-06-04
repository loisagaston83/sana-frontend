import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory, type Router, type RouteRecordRaw } from 'vue-router'
import { authGuard } from '../guard'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import * as authApi from '@/features/auth/service/authApi'

vi.mock('@/features/auth/service/authApi', () => ({
  getCsrfCookie: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  me: vi.fn(),
  meContext: vi.fn(),
}))

// Componentes triviales: el RED observa el DESTINO del guard, no que monten.
const Stub = { template: '<div />' }

/**
 * (T019) RED del guard de autorizacion por permiso (Path A, F-i: router de fixture).
 *
 * Router de prueba aislado (no el real de router/index.ts) con rutas que declaran
 * meta.requiresAuth / meta.permission / meta.anyPermission. El guard real (hoy STUB
 * no-op en guard.ts) se engancha con beforeEach. Estado RED esperado: el stub
 * devuelve undefined siempre -> ningun caso de autorizacion se cumple -> rojo por
 * logica ausente (no por build: compila contra el stub).
 *
 * Contrato (ADR-0014 + plan.md:131-133):
 *   no-auth + requiresAuth -> redirect /login ; auth sin permiso -> 403 forbidden (no a login).
 *   Decide por can/canAny; NUNCA por rol (FRONT-003). B+: !hydrated -> hydrate antes de resolver.
 */
function makeRouter(): Router {
  const routes: RouteRecordRaw[] = [
    { path: '/', name: 'home', component: Stub, meta: { requiresAuth: true } },
    { path: '/login', name: 'login', component: Stub },
    { path: '/forbidden', name: 'forbidden', component: Stub },
    { path: '/libre', name: 'libre', component: Stub },
    {
      path: '/protegida',
      name: 'protegida',
      component: Stub,
      meta: { requiresAuth: true, permission: 'user.view' },
    },
    {
      path: '/multi',
      name: 'multi',
      component: Stub,
      meta: { requiresAuth: true, anyPermission: ['user.view', 'user.edit'] },
    },
  ]
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.beforeEach(authGuard)
  return router
}

describe('authGuard — autorizacion por permiso (T019)', () => {
  let router: Router

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    router = makeRouter()
  })

  it('no autenticado en ruta requiresAuth: redirige a login', async () => {
    // store fresco: user=null, hydrated=false -> no autenticado
    vi.mocked(authApi.me).mockRejectedValue(new Error('401')) // sin sesion
    await router.push('/protegida').catch(() => {})
    expect(router.currentRoute.value.name).toBe('login') // stub: queda en 'protegida' -> RED
  })

  it('autenticado sin el permiso: resuelve a forbidden (no a login)', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never // identidad presente (login previo)
    store.hydrated = true
    store.permissions = ['otro.permiso']
    await router.push('/protegida').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden') // stub: 'protegida' -> RED
  })

  it('autenticado con el permiso: deja pasar', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never
    store.hydrated = true
    store.permissions = ['user.view']
    await router.push('/protegida').catch(() => {})
    expect(router.currentRoute.value.name).toBe('protegida') // stub pasa por azar; ver nota abajo
  })

  it('anyPermission: pasa si canAny, si no forbidden', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never
    store.hydrated = true
    store.permissions = ['user.edit'] // tiene uno de los dos
    await router.push('/multi').catch(() => {})
    expect(router.currentRoute.value.name).toBe('multi')

    store.permissions = ['nada'] // ninguno
    // salir de /multi primero: push a la misma ruta es navegacion duplicada
    // (vue-router no re-ejecuta el guard) y el assert quedaria en 'multi'.
    await router.push('/libre').catch(() => {})
    await router.push('/multi').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  it('nunca lee el rol (FRONT-003): con roles vacios pero permiso correcto, pasa', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never
    store.hydrated = true
    store.roles = [] // sin roles
    store.permissions = ['user.view'] // pero con el permiso
    await router.push('/protegida').catch(() => {})
    // si el guard mirara rol, bloquearia; como mira can(), pasa:
    expect(router.currentRoute.value.name).toBe('protegida')
  })

  it('B+: sesion valida pero !hydrated, el guard dispara hydrate antes de resolver', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never // hay sesion (login ocurrio) ...
    store.hydrated = false // ... pero contexto no hidratado (p. ej. refresh)
    vi.mocked(authApi.me).mockResolvedValue({ operators: [{ id: 10 }] } as never)
    vi.mocked(authApi.meContext).mockResolvedValue({
      roles: ['admin'],
      permissions: ['user.view'],
    } as never)
    await router.push('/protegida').catch(() => {})
    expect(vi.mocked(authApi.me)).toHaveBeenCalledTimes(1) // stub no hidrata -> 0 -> RED
  })
})

/**
 * (T019 refuerzo) Casos que el RED original no distinguia.
 *
 * 1. refresh real: store VACIO (user=null, hydrated=false) + ruta requiresAuth +
 *    cookie valida (me resuelve). El guard debe INTENTAR hidratar y dejar pasar.
 *    Falla con la logica (A) `isAuthenticated && !hydrated` (no hidrata -> login);
 *    pasa con (B') `requiresAuth && !hydrated -> try hydrate`. Blinda el anti-bounce.
 * 2. login + autenticado -> home: regla portada del guard inline; el RED original
 *    no la cubria. Un usuario ya hidratado que navega a /login va a home.
 */
describe('authGuard — refuerzo refresh + login redirect (T019+)', () => {
  let router: Router

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    router = makeRouter()
  })

  it('refresh real: store vacio + requiresAuth + cookie valida => hidrata y pasa', async () => {
    // store fresco: user=null, hydrated=false (in-memory tras refresh)
    vi.mocked(authApi.me).mockResolvedValue({ operators: [{ id: 10 }] } as never)
    vi.mocked(authApi.meContext).mockResolvedValue({
      roles: ['admin'],
      permissions: ['user.view'],
    } as never)
    await router.push('/protegida').catch(() => {})
    // (B') intenta hidratar pese a store vacio; cookie valida => entra a 'protegida'.
    // (A) no hidrataria (isAuthenticated=false) => caeria en 'login'. Este assert separa A de B'.
    expect(vi.mocked(authApi.me)).toHaveBeenCalledTimes(1)
    expect(router.currentRoute.value.name).toBe('protegida')
  })

  it('login + autenticado: navegar a /login redirige a home', async () => {
    const store = useAuthStore()
    store.user = { id: 'u-1' } as never
    store.hydrated = true
    await router.push('/login').catch(() => {})
    expect(router.currentRoute.value.name).toBe('home') // stub deja en 'login' -> RED
  })
})
