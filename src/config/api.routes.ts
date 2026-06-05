/**
 * Mapa de rutas API — fuente de verdad única (CLAUDE.md).
 *
 * Cada ruta es un path completo desde la raíz del host. El cliente Axios
 * usa `baseURL = host` (sin prefijo, ver src/config/env.ts), así que el
 * prefijo de la API versionada vive acá, no en env.
 *
 * Excepción: `csrfCookie` vive FUERA de /api/v1 — Sanctum lo registra en
 * la raíz del host. Es el caso que más fácil se rompe si se mete el prefijo
 * en baseURL; por eso el mapa lo expresa explícitamente sin prefijo.
 *
 * Contrato del back (Laravel 12 + Sanctum, confirmado):
 * - GET   /sanctum/csrf-cookie   (fuera de /api/v1)
 * - POST  /api/v1/login
 * - POST  /api/v1/logout
 * - POST  /api/v1/forgot-password
 * - POST  /api/v1/reset-password
 * - POST  /api/v1/activate
 * - POST  /api/v1/activate/resend
 * - GET   /api/v1/me
 * - GET   /api/v1/me/context
 * - PATCH /api/v1/me/password
 */

/** Prefijo de la API versionada del back. */
const API_PREFIX = '/api/v1'

export const apiRoutes = {
  csrfCookie: '/sanctum/csrf-cookie', // ← excepción, sin prefijo
  login: `${API_PREFIX}/login`,
  logout: `${API_PREFIX}/logout`,
  forgotPassword: `${API_PREFIX}/forgot-password`,
  resetPassword: `${API_PREFIX}/reset-password`,
  activate: `${API_PREFIX}/activate`,
  activateResend: `${API_PREFIX}/activate/resend`,
  me: `${API_PREFIX}/me`,
  meContext: `${API_PREFIX}/me/context`,
  meRouteToday: `${API_PREFIX}/me/route-today`,
  pickups: `${API_PREFIX}/pickups`,
  changePassword: `${API_PREFIX}/me/password`,
  users: `${API_PREFIX}/users`,
  generators: `${API_PREFIX}/generators`,
  vehicles: `${API_PREFIX}/vehicles`,
  drivers: `${API_PREFIX}/drivers`,
  plants: `${API_PREFIX}/plants`,
  sucursales: `${API_PREFIX}/sucursales`,
  routes: `${API_PREFIX}/routes`,
  routeTemplates: `${API_PREFIX}/route-templates`,
  pickupRequests: `${API_PREFIX}/pickup-requests`,
} as const

export type ApiRouteKey = keyof typeof apiRoutes
