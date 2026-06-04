import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  PickupRequestCreatePayload,
  PickupRequestListItem,
  PickupRequestStatus,
} from '../types/pickupRequest'

/**
 * Service de solicitudes de recolección bajo demanda (SANA-3, US4). Wrapper HTTP puro;
 * X-Operator-Id lo inyecta el interceptor. No hay endpoint de detalle: las acciones
 * (assign/cancel) se operan desde el listado.
 */

/** GET /api/v1/pickup-requests — listado, filtro opcional por estado. */
export async function listPickupRequests(
  status?: PickupRequestStatus,
): Promise<PickupRequestListItem[]> {
  const response = await apiClient.get<{ data: PickupRequestListItem[] }>(
    apiRoutes.pickupRequests,
    { params: status ? { status } : undefined },
  )
  return response.data.data
}

/** POST /api/v1/pickup-requests — alta (201), nace pending. */
export async function createPickupRequest(
  payload: PickupRequestCreatePayload,
): Promise<PickupRequestListItem> {
  const response = await apiClient.post<{ data: PickupRequestListItem }>(
    apiRoutes.pickupRequests,
    payload,
  )
  return response.data.data
}

/** POST /api/v1/pickup-requests/{uuid}/assign — asigna a una ruta. */
export async function assignPickupRequest(
  uuid: string,
  routeUuid: string,
): Promise<PickupRequestListItem> {
  const response = await apiClient.post<{ data: PickupRequestListItem }>(
    `${apiRoutes.pickupRequests}/${uuid}/assign`,
    { route_uuid: routeUuid },
  )
  return response.data.data
}

/** POST /api/v1/pickup-requests/{uuid}/cancel — cancela la solicitud. */
export async function cancelPickupRequest(uuid: string): Promise<PickupRequestListItem> {
  const response = await apiClient.post<{ data: PickupRequestListItem }>(
    `${apiRoutes.pickupRequests}/${uuid}/cancel`,
  )
  return response.data.data
}
