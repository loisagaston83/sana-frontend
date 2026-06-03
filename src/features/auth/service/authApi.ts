import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { User } from '../types/user'
import type { MeUser, MeResponse, MeContextResponse } from '../types/me'

/**
 * Capa de service de auth — wrappers HTTP PUROS sobre el cliente Axios.
 *
 * No maneja estado ni orquesta flujo: las tres funciones son atómicas e
 * independientes. La composición (ej. csrf-cookie ANTES de login) es
 * responsabilidad del store (useAuthStore, F2a-3), no de este service.
 * Así el service queda trivialmente testeable y sin lógica de flujo.
 */

interface Credentials {
  email: string
  password: string
}

/**
 * Dispara la cookie XSRF de Sanctum. GET fuera del prefijo /api/v1
 * (excepción del mapa de rutas). No devuelve nada útil.
 */
export async function getCsrfCookie(): Promise<void> {
  await apiClient.get(apiRoutes.csrfCookie)
}

/**
 * POST /api/v1/login. Devuelve el User ya desempaquetado.
 * Doble desempaquetado: Axios envuelve en `response.data`, el backend
 * envuelve en `{ data: {...} }` → el User real está en `response.data.data`.
 */
export async function login(credentials: Credentials): Promise<User> {
  const response = await apiClient.post<{ data: User }>(apiRoutes.login, credentials)
  return response.data.data
}

/**
 * POST /api/v1/logout. Reusa la sesión viva (no requiere csrf-cookie
 * aparte). No devuelve nada útil.
 */
export async function logout(): Promise<void> {
  await apiClient.post(apiRoutes.logout)
}

/**
 * GET /api/v1/me. Identidad + operadores del usuario autenticado (SANA-1, U2).
 * Doble desempaquetado como login: Axios envuelve en `response.data`, el back
 * en `{ data: {...} }` → la identidad real está en `response.data.data`.
 */
export async function me(): Promise<MeUser> {
  const response = await apiClient.get<MeResponse>(apiRoutes.me)
  return response.data.data
}

/**
 * GET /api/v1/me/context. Roles + permisos scopeados al operador activo
 * (SANA-1, U2). Respuesta PLANA (sin envelope `data`) → se devuelve tal cual.
 */
export async function meContext(): Promise<MeContextResponse> {
  const response = await apiClient.get<MeContextResponse>(apiRoutes.meContext)
  return response.data
}

/**
 * POST /api/v1/forgot-password. Wrapper puro: el caller dispara getCsrfCookie
 * antes (igual que login). 200 anti-enumeración (mismo resultado exista o no
 * el email, REGLA-011). No devuelve nada útil.
 */
export async function forgotPassword(email: string): Promise<void> {
  await apiClient.post(apiRoutes.forgotPassword, { email })
}

interface ResetPasswordPayload {
  token: string
  email: string
  password: string
  password_confirmation: string
}

/**
 * POST /api/v1/reset-password. Wrapper puro: el caller dispara getCsrfCookie
 * antes. Tras 200 el back invalida todas las sesiones (REGLA-010) → re-login
 * obligatorio. No devuelve nada útil.
 */
export async function resetPassword(payload: ResetPasswordPayload): Promise<void> {
  await apiClient.post(apiRoutes.resetPassword, payload)
}

interface ActivateAccountPayload {
  token: string
  password: string
  password_confirmation: string
}

/**
 * POST /api/v1/activate. Wrapper puro: el caller dispara getCsrfCookie antes.
 * Activa la cuenta definiendo su contraseña; el token identifica al usuario
 * (NO se manda email). Tras 200 la cuenta queda 'active' → puede iniciar sesión.
 */
export async function activate(payload: ActivateAccountPayload): Promise<void> {
  await apiClient.post(apiRoutes.activate, payload)
}

/**
 * POST /api/v1/activate/resend. Wrapper puro: el caller dispara getCsrfCookie
 * antes. Silencioso/anti-enumeración (mismo 200 exista o no la cuenta pendiente;
 * rate-limit 3/h por email en el back). No devuelve nada útil.
 */
export async function resendActivation(email: string): Promise<void> {
  await apiClient.post(apiRoutes.activateResend, { email })
}
