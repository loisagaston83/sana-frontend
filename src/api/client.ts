import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosError } from 'axios'
import { env } from '@/config/env'
import { apiRoutes } from '@/config/api.routes'
import { useOperatorStore } from '@/shared/stores/operatorStore'

/**
 * Paths que NO requieren X-Operator-Id en el request.
 * Flujos pre-sesion (csrf-cookie + auth publicos) donde aun no hay
 * operador seleccionado. Se listan explicitamente porque operatorStore
 * persiste activeId: un activeId stale de una sesion previa haria que el
 * guard `activeId !== null` filtre el header en flujos pre-sesion.
 * changePassword NO va aca: es post-sesion (auth:sanctum), el operador aplica.
 */
const OPERATOR_WHITELIST: readonly string[] = [
  apiRoutes.csrfCookie,
  apiRoutes.login,
  apiRoutes.logout,
  apiRoutes.forgotPassword,
  apiRoutes.resetPassword,
  apiRoutes.activate,
  apiRoutes.activateResend,
] as const

export type OperatorRequestError = {
  kind: 'operator_request'
  code: 'operator_header_missing' | 'operator_access_denied'
  status: 400 | 403
}

/**
 * Cliente HTTP configurado para Sanctum cookie-based
 * (ADR-0002 back) + multi-tenant via X-Operator-Id (decision
 * de protocolo SANA).
 *
 * - withCredentials: true para enviar cookies de sesion.
 * - withXSRFToken: true es OBLIGATORIO en axios >=1.6 para adjuntar el
 *   header X-XSRF-TOKEN en requests cross-site. Front (sanafront.sana.local)
 *   y back (sanaback.sana.local) son subdominios distintos => axios los trata
 *   como cross-site: con solo withCredentials manda la cookie XSRF-TOKEN pero
 *   NO el header, y Sanctum responde 419. Los nombres xsrf* se fijan explicitos
 *   (coinciden con los defaults, pero cierran la micro-deuda y documentan la intencion).
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

/**
 * Interceptor request: inyecta X-Operator-Id desde el
 * operatorStore, salvo en paths whitelisteados.
 */
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const path = config.url ?? ''
  const isWhitelisted = OPERATOR_WHITELIST.some((p) => path.startsWith(p))

  if (!isWhitelisted) {
    const operatorStore = useOperatorStore()
    const operatorId = operatorStore.activeId

    if (operatorId !== null) {
      config.headers.set('X-Operator-Id', String(operatorId))
    }
  }

  return config
})

/**
 * Interceptor response: maneja 401 redirigiendo a /login.
 * Decision: redirect via window.location para evitar acoplar
 * el cliente HTTP con el router. Reevaluar en E.2 si conviene
 * emitir evento al store auth en su lugar.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      // Sesión murió server-side: limpiar el estado de Pinia (para que la UI no
      // quede "logueada") y hard redirect a /login. useAuthStore se importa
      // DINÁMICAMENTE acá dentro: evita el ciclo client→useAuthStore→authApi→
      // @/api→client y cumple "no a nivel módulo".
      void import('@/features/auth/stores/useAuthStore').then((m) => m.useAuthStore().clear())
      window.location.href = '/login'
    }

    const data = error.response?.data as { code?: string } | undefined
    const code = data?.code
    if (
      error.response &&
      (code === 'operator_header_missing' || code === 'operator_access_denied')
    ) {
      const normalized: OperatorRequestError = {
        kind: 'operator_request',
        code,
        status: error.response.status as 400 | 403,
      }
      return Promise.reject(normalized)
    }

    return Promise.reject(error)
  },
)

export default apiClient
