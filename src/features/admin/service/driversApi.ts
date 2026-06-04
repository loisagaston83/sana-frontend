import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  DriverCreatePayload,
  DriverDetail,
  DriverListItem,
  DriverUpdatePayload,
} from '../types/driver'

/**
 * Service de gestion de choferes (U-1a). Wrapper HTTP puro sobre el cliente
 * compartido. El header X-Operator-Id lo inyecta el interceptor de Axios
 * (client.ts); este service NO lo toca. La ruta `drivers` NO esta en la
 * OPERATOR_WHITELIST: es tenant-scoped post-login, igual que `users`/`generators`/
 * `vehicles`.
 */

/**
 * GET /api/v1/drivers. Choferes del operador activo. Doble desempaquetado:
 * Axios envuelve en `response.data`, el back en `{ data: [...] }`
 * (DriverResource::collection) -> el array real esta en `response.data.data`.
 */
export async function listDrivers(): Promise<DriverListItem[]> {
  const response = await apiClient.get<{ data: DriverListItem[] }>(apiRoutes.drivers)
  return response.data.data
}

/**
 * GET /api/v1/drivers/{uuid}. Detalle de un chofer del operador activo. Un JsonResource
 * simple envuelve en `{ data: {...} }` -> el objeto real esta en response.data.data.
 */
export async function getDriver(uuid: string): Promise<DriverDetail> {
  const response = await apiClient.get<{ data: DriverDetail }>(`${apiRoutes.drivers}/${uuid}`)
  return response.data.data
}

/**
 * POST /api/v1/drivers. Alta de chofer (201). Devuelve el detalle creado.
 */
export async function createDriver(payload: DriverCreatePayload): Promise<DriverDetail> {
  const response = await apiClient.post<{ data: DriverDetail }>(apiRoutes.drivers, payload)
  return response.data.data
}

/**
 * PUT /api/v1/drivers/{uuid}. Edicion de chofer. Devuelve el detalle actualizado.
 */
export async function updateDriver(
  uuid: string,
  payload: DriverUpdatePayload,
): Promise<DriverDetail> {
  const response = await apiClient.put<{ data: DriverDetail }>(
    `${apiRoutes.drivers}/${uuid}`,
    payload,
  )
  return response.data.data
}
