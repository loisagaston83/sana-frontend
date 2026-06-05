import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { RouteToday } from '../types/ruta'

/**
 * Service de la PWA del Recolector (SANA-4). Wrapper HTTP puro sobre el cliente
 * compartido; el header X-Operator-Id lo inyecta el interceptor de Axios. Doble
 * desempaquetado: Axios (response.data) + back ({ data }).
 */

/**
 * GET /api/v1/me/route-today (F1) — ruta publicada del día del chofer autenticado +
 * maestros para operar. 404 (code route.none_today) cuando no tiene ruta hoy.
 */
export async function getRouteToday(): Promise<RouteToday> {
  const response = await apiClient.get<{ data: RouteToday }>(apiRoutes.meRouteToday)
  return response.data.data
}
