import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AxiosAdapter, AxiosError } from 'axios'
import { apiClient } from '@/api/client'
import { apiRoutes } from '@/config/api.routes'
import { axiosError, createTestPinia } from '@/shared/test/helpers'

/**
 * T005 — RED del interceptor de respuesta (src/api/client.ts): tenancy 400/403.
 *
 * Contrato cerrado (Gaston, decisor unico): el interceptor CLASIFICA y NORMALIZA
 * los dos codigos de tenancy, SIN side-effects (limpiar activeId / redirect es
 * logica de nivel U, fuera del interceptor).
 *
 * Wire real (verificado en disco — app/Http/Middleware/ResolveOperator.php):
 *   400 { message, code: 'operator_header_missing' }
 *   403 { message, code: 'operator_access_denied' }
 * Body PLANO: el code vive en response.data.code.
 *
 * Forma normalizada objetivo (GREEN T008): { kind: 'operator_request', code, status }.
 *
 * Hoy el interceptor solo trata el 401; el resto se rechaza CRUDO
 * => los casos 1 y 2 son ROJO por la rama de normalizacion ausente.
 * Los casos 3 y 4 nacen VERDE (guardas de contrato/regresion).
 */

const originalAdapter = apiClient.defaults.adapter

function rejectNextWith(error: AxiosError): void {
  const adapter: AxiosAdapter = () => Promise.reject(error)
  apiClient.defaults.adapter = adapter
}

describe('apiClient response interceptor — tenancy 400/403 (T005)', () => {
  beforeEach(() => {
    createTestPinia() // el request interceptor consume useOperatorStore()
  })

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
  })

  it('normaliza 400 operator_header_missing a { kind, code, status }', async () => {
    rejectNextWith(
      axiosError(400, { message: 'Missing X-Operator-Id header', code: 'operator_header_missing' }),
    )

    await expect(apiClient.get(apiRoutes.me)).rejects.toMatchObject({
      kind: 'operator_request',
      code: 'operator_header_missing',
      status: 400,
    })
  })

  it('normaliza 403 operator_access_denied a { kind, code, status }', async () => {
    rejectNextWith(
      axiosError(403, { message: 'Operator access denied', code: 'operator_access_denied' }),
    )

    await expect(apiClient.get(apiRoutes.me)).rejects.toMatchObject({
      kind: 'operator_request',
      code: 'operator_access_denied',
      status: 403,
    })
  })

  it('no produce side-effects en 403 (no redirige a /login)', async () => {
    const hrefBefore = window.location.href
    rejectNextWith(
      axiosError(403, { message: 'Operator access denied', code: 'operator_access_denied' }),
    )

    await expect(apiClient.get(apiRoutes.me)).rejects.toBeTruthy()
    expect(window.location.href).toBe(hrefBefore)
  })

  it('NO normaliza un 400 de validacion sin code de tenancy (sin sobre-captura)', async () => {
    rejectNextWith(
      axiosError(400, { message: 'The given data was invalid.', errors: { email: ['requerido'] } }),
    )

    await expect(apiClient.get(apiRoutes.me)).rejects.not.toMatchObject({
      kind: 'operator_request',
    })
  })
})
