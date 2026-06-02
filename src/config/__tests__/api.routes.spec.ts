import { describe, it, expect } from 'vitest'
import { apiRoutes } from '../api.routes'

/**
 * El mapa de rutas es config: un error acá rompe el login en silencio
 * (pega a la URL equivocada). Por eso se verifican las URLs EXACTAS del
 * contrato del back, una por una.
 */
describe('apiRoutes', () => {
  it('construye las rutas bajo /api/v1 con los paths exactos del contrato', () => {
    expect(apiRoutes.login).toBe('/api/v1/login')
    expect(apiRoutes.logout).toBe('/api/v1/logout')
    expect(apiRoutes.forgotPassword).toBe('/api/v1/forgot-password')
    expect(apiRoutes.resetPassword).toBe('/api/v1/reset-password')
    expect(apiRoutes.activate).toBe('/api/v1/activate')
    expect(apiRoutes.activateResend).toBe('/api/v1/activate/resend')
    expect(apiRoutes.changePassword).toBe('/api/v1/me/password')
  })

  it('expone csrfCookie FUERA del prefijo /api/v1 (excepción Sanctum)', () => {
    expect(apiRoutes.csrfCookie).toBe('/sanctum/csrf-cookie')
    expect(apiRoutes.csrfCookie).not.toContain('/api/v1')
  })

  it('todas las rutas salvo csrfCookie llevan el prefijo /api/v1', () => {
    for (const [key, path] of Object.entries(apiRoutes)) {
      if (key === 'csrfCookie') continue
      expect(path.startsWith('/api/v1/')).toBe(true)
    }
  })
})
