import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory, type Router } from 'vue-router'
import { routes } from '@/router'
import { authGuard } from '../guard'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import * as authApi from '@/features/auth/service/authApi'

vi.mock('@/features/auth/service/authApi', () => ({
  getCsrfCookie: vi.fn(), login: vi.fn(), logout: vi.fn(),
  me: vi.fn(), meContext: vi.fn(),
}))

/**
 * (T029) RED de ruteo U7: cada una de las 5 rutas core devuelve 403 (name 'forbidden')
 * para un usuario autenticado+hidratado SIN su permiso. Usa el routes REAL exportado de
 * router/index.ts + el authGuard real, sobre un router de memoria fresco por test.
 *
 * Estado RED (HEAD a4a29e7, antes de T031):
 *   - / existe pero sin meta.permission -> usuario sin user.view pasa a home, no a forbidden -> rojo.
 *   - /recolector /planta /gerencia /portal NO estan en routes -> push sin match -> no forbidden -> rojo.
 * GREEN (T031): registrar las 5 rutas con su meta en el routes exportado.
 *
 * Mapa permiso<->ruta (ADR-0014):
 *   / -> user.view | /recolector -> route.view_own |
 *   /planta -> any[reception.create, reception.reconcile] |
 *   /gerencia -> dashboard.view | /portal -> any[troquel.view, report.view]
 */
function makeRouter(): Router {
  const router = createRouter({ history: createMemoryHistory(), routes })
  router.beforeEach(authGuard)
  return router
}

// usuario autenticado + hidratado con un set de permisos dado
function seedUser(permissions: string[]): void {
  const store = useAuthStore()
  store.user = { id: 'u-1' } as never
  store.hydrated = true
  store.permissions = permissions
}

describe('ruteo U7 — 403 por permiso en rutas core (T029)', () => {
  let router: Router

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    router = makeRouter()
  })

  it('/ sin user.view -> forbidden', async () => {
    seedUser(['otro.permiso'])
    await router.push('/').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  it('/recolector sin route.view_own -> forbidden', async () => {
    seedUser(['otro.permiso'])
    await router.push('/recolector').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  it('/planta sin reception.* -> forbidden', async () => {
    seedUser(['otro.permiso'])
    await router.push('/planta').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  it('/gerencia sin dashboard.view -> forbidden', async () => {
    seedUser(['otro.permiso'])
    await router.push('/gerencia').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  it('/portal sin troquel.view ni report.view -> forbidden', async () => {
    seedUser(['otro.permiso'])
    await router.push('/portal').catch(() => {})
    expect(router.currentRoute.value.name).toBe('forbidden')
  })

  // S2: anti-sobre-bloqueo. Verde-por-ahora en el RED (/ no gatea aun);
  // en el GREEN debe SEGUIR verde, ya por la logica de permiso correcta.
  it('/ con user.view -> pasa (anti-sobre-bloqueo)', async () => {
    seedUser(['user.view'])
    await router.push('/').catch(() => {})
    expect(router.currentRoute.value.name).toBe('home')
  })
})
