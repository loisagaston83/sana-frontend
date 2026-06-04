import { describe, it, expect } from 'vitest'
import { resolveLanding } from '../landing'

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
