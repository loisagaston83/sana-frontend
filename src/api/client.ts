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

/**
 * Cliente HTTP configurado para Sanctum cookie-based
 * (ADR-0002 back) + multi-tenant via X-Operator-Id (decision
 * de protocolo SANA).
 *
 * - withCredentials: true para enviar cookies de sesion.
 * - XSRF automatico (defaults de Axios compatibles con Sanctum:
 *   xsrfCookieName XSRF-TOKEN, xsrfHeaderName X-XSRF-TOKEN).
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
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
    if (error.response?.status === 401) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default apiClient
