import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  RouteCreatePayload,
  RouteDetail,
  RouteListItem,
  RouteStatus,
  RouteStopPayload,
  RouteUpdatePayload,
} from '../types/route'

/**
 * Service de planificación de rutas (SANA-3). Wrapper HTTP puro sobre el cliente
 * compartido; el header X-Operator-Id lo inyecta el interceptor de Axios. Doble
 * desempaquetado: Axios (response.data) + back ({ data }).
 *
 * status NO se edita por PATCH: las transiciones son endpoints de acción dedicados
 * (publish/close), no actualizaciones de campo (ADR-0023).
 */

/** GET /api/v1/routes — listado del operador activo, filtro opcional por estado. */
export async function listRoutes(status?: RouteStatus): Promise<RouteListItem[]> {
  const response = await apiClient.get<{ data: RouteListItem[] }>(apiRoutes.routes, {
    params: status ? { status } : undefined,
  })
  return response.data.data
}

/** GET /api/v1/routes/{uuid} — detalle con paradas. */
export async function getRoute(uuid: string): Promise<RouteDetail> {
  const response = await apiClient.get<{ data: RouteDetail }>(`${apiRoutes.routes}/${uuid}`)
  return response.data.data
}

/** POST /api/v1/routes — alta (201), nace en draft. */
export async function createRoute(payload: RouteCreatePayload): Promise<RouteDetail> {
  const response = await apiClient.post<{ data: RouteDetail }>(apiRoutes.routes, payload)
  return response.data.data
}

/** PATCH /api/v1/routes/{uuid} — edición parcial (sólo en draft). */
export async function updateRoute(uuid: string, payload: RouteUpdatePayload): Promise<RouteDetail> {
  const response = await apiClient.patch<{ data: RouteDetail }>(
    `${apiRoutes.routes}/${uuid}`,
    payload,
  )
  return response.data.data
}

/** DELETE /api/v1/routes/{uuid} — baja lógica (sólo en draft). */
export async function deleteRoute(uuid: string): Promise<void> {
  await apiClient.delete(`${apiRoutes.routes}/${uuid}`)
}

/** PUT /api/v1/routes/{uuid}/stops — reemplaza el set de paradas (sólo en draft). */
export async function syncRouteStops(
  uuid: string,
  stops: RouteStopPayload[],
): Promise<RouteDetail> {
  const response = await apiClient.put<{ data: RouteDetail }>(`${apiRoutes.routes}/${uuid}/stops`, {
    stops,
  })
  return response.data.data
}

/** POST /api/v1/routes/{uuid}/publish — transición draft → published. */
export async function publishRoute(uuid: string): Promise<RouteDetail> {
  const response = await apiClient.post<{ data: RouteDetail }>(
    `${apiRoutes.routes}/${uuid}/publish`,
  )
  return response.data.data
}

/** POST /api/v1/routes/{uuid}/close — transición completed → closed. */
export async function closeRoute(uuid: string): Promise<RouteDetail> {
  const response = await apiClient.post<{ data: RouteDetail }>(`${apiRoutes.routes}/${uuid}/close`)
  return response.data.data
}
