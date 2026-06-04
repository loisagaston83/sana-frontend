import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { RouteStopPayload } from '../types/route'
import type {
  RouteTemplateCreatePayload,
  RouteTemplateDetail,
  RouteTemplateListItem,
  RouteTemplateUpdatePayload,
} from '../types/routeTemplate'

/**
 * Service de plantillas de ruta (SANA-3, US2). Wrapper HTTP puro; X-Operator-Id lo
 * inyecta el interceptor. La materialización a rutas concretas la hace un comando
 * programado del back (no hay endpoint "generar ahora").
 */

/** GET /api/v1/route-templates — listado, filtro opcional por activo. */
export async function listRouteTemplates(active?: boolean): Promise<RouteTemplateListItem[]> {
  const response = await apiClient.get<{ data: RouteTemplateListItem[] }>(
    apiRoutes.routeTemplates,
    {
      params: active === undefined ? undefined : { active },
    },
  )
  return response.data.data
}

/** GET /api/v1/route-templates/{uuid} — detalle con paradas. */
export async function getRouteTemplate(uuid: string): Promise<RouteTemplateDetail> {
  const response = await apiClient.get<{ data: RouteTemplateDetail }>(
    `${apiRoutes.routeTemplates}/${uuid}`,
  )
  return response.data.data
}

/** POST /api/v1/route-templates — alta (201). */
export async function createRouteTemplate(
  payload: RouteTemplateCreatePayload,
): Promise<RouteTemplateDetail> {
  const response = await apiClient.post<{ data: RouteTemplateDetail }>(
    apiRoutes.routeTemplates,
    payload,
  )
  return response.data.data
}

/** PATCH /api/v1/route-templates/{uuid} — edición parcial. */
export async function updateRouteTemplate(
  uuid: string,
  payload: RouteTemplateUpdatePayload,
): Promise<RouteTemplateDetail> {
  const response = await apiClient.patch<{ data: RouteTemplateDetail }>(
    `${apiRoutes.routeTemplates}/${uuid}`,
    payload,
  )
  return response.data.data
}

/** DELETE /api/v1/route-templates/{uuid} — baja lógica. */
export async function deleteRouteTemplate(uuid: string): Promise<void> {
  await apiClient.delete(`${apiRoutes.routeTemplates}/${uuid}`)
}

/** PUT /api/v1/route-templates/{uuid}/stops — reemplaza el set de paradas. */
export async function syncRouteTemplateStops(
  uuid: string,
  stops: RouteStopPayload[],
): Promise<RouteTemplateDetail> {
  const response = await apiClient.put<{ data: RouteTemplateDetail }>(
    `${apiRoutes.routeTemplates}/${uuid}/stops`,
    { stops },
  )
  return response.data.data
}
