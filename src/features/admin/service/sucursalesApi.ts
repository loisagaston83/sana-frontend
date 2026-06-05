import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  SucursalCreatePayload,
  SucursalDetail,
  SucursalListItem,
  SucursalUpdatePayload,
} from '../types/sucursal'

/**
 * Service de gestión de sucursales de un generador (parte del agregado Generator).
 * Wrapper HTTP puro; X-Operator-Id lo inyecta el interceptor. Doble desempaquetado
 * (Axios `response.data` + back `{ data }`).
 */

/** GET /api/v1/generators/{uuid}/sucursales */
export async function listSucursales(generatorUuid: string): Promise<SucursalListItem[]> {
  const response = await apiClient.get<{ data: SucursalListItem[] }>(
    `${apiRoutes.generators}/${generatorUuid}/sucursales`,
  )
  return response.data.data
}

/** GET /api/v1/sucursales/{uuid} */
export async function getSucursal(uuid: string): Promise<SucursalDetail> {
  const response = await apiClient.get<{ data: SucursalDetail }>(`${apiRoutes.sucursales}/${uuid}`)
  return response.data.data
}

/** POST /api/v1/generators/{uuid}/sucursales — alta (201). */
export async function createSucursal(
  generatorUuid: string,
  payload: SucursalCreatePayload,
): Promise<SucursalDetail> {
  const response = await apiClient.post<{ data: SucursalDetail }>(
    `${apiRoutes.generators}/${generatorUuid}/sucursales`,
    payload,
  )
  return response.data.data
}

/** PATCH /api/v1/sucursales/{uuid} — edición. */
export async function updateSucursal(
  uuid: string,
  payload: SucursalUpdatePayload,
): Promise<SucursalDetail> {
  const response = await apiClient.patch<{ data: SucursalDetail }>(
    `${apiRoutes.sucursales}/${uuid}`,
    payload,
  )
  return response.data.data
}

/** DELETE /api/v1/sucursales/{uuid} — baja lógica. */
export async function deleteSucursal(uuid: string): Promise<void> {
  await apiClient.delete(`${apiRoutes.sucursales}/${uuid}`)
}
