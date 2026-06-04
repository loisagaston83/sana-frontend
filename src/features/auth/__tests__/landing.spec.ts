import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { resolveLanding, landingForCurrentUser } from '../landing'
import { useAuthStore } from '../stores/useAuthStore'

/**
 * (T022) RED de resolveLanding: mapea roles -> path de aterrizaje post-login.
 * Strings de rol verbatim del back (RoleSeeder):
 *   'Administrativo' 'Recolector' 'Operador' 'Gerencia' 'Generador' 'super-admin'.
 * Orden de tabla, primer match ante multi-rol. Fallback (vacio/desconocido) -> /403.
 * Stub devuelve '' -> todos los asserts fallan -> RED legitimo, compila.
 */
describe('resolveLanding — aterrizaje por rol (T022)', () => {
  it('Administrativo -> /', () => {
    expect(resolveLanding(['Administrativo'])).toBe('/')
  })

  it('Recolector -> /recolector', () => {
    expect(resolveLanding(['Recolector'])).toBe('/recolector')
  })

  it('Operador -> /planta', () => {
    expect(resolveLanding(['Operador'])).toBe('/planta')
  })

  it('Gerencia -> /gerencia', () => {
    expect(resolveLanding(['Gerencia'])).toBe('/gerencia')
  })

  it('Generador -> /portal', () => {
    expect(resolveLanding(['Generador'])).toBe('/portal')
  })

  it('super-admin -> /', () => {
    expect(resolveLanding(['super-admin'])).toBe('/')
  })

  it('multi-rol: primer match del orden de tabla gana (Administrativo sobre Gerencia)', () => {
    expect(resolveLanding(['Gerencia', 'Administrativo'])).toBe('/')
  })

  it('multi-rol sin Administrativo: gana el primero del orden (Operador sobre Gerencia)', () => {
    expect(resolveLanding(['Gerencia', 'Operador'])).toBe('/planta')
  })

  it('fallback: roles vacio -> /403', () => {
    expect(resolveLanding([])).toBe('/403')
  })

  it('fallback: rol desconocido -> /403', () => {
    expect(resolveLanding(['RolInexistente'])).toBe('/403')
  })
})

/**
 * (T024-wrapper) landingForCurrentUser: lee store.roles y delega en resolveLanding.
 * Verifica que lee del store correcto y delega; no reproduce los 10 casos de
 * resolveLanding (ya cubiertos). Stub devuelve '' -> RED por asercion.
 */
describe('landingForCurrentUser — lee store.roles y delega (T024)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('store con rol Operador -> /planta', () => {
    const store = useAuthStore()
    store.roles = ['Operador']
    expect(landingForCurrentUser(store)).toBe('/planta')
  })

  it('store con roles vacios -> /403 (delega el fallback)', () => {
    const store = useAuthStore()
    store.roles = []
    expect(landingForCurrentUser(store)).toBe('/403')
  })
})
