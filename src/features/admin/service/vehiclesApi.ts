import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  VehicleCreatePayload,
  VehicleDetail,
  VehicleListItem,
  VehicleUpdatePayload,
} from '../types/vehicle'

/**
 * Service de gestion de vehiculos (U-1a). Wrapper HTTP puro sobre el cliente
 * compartido. El header X-Operator-Id lo inyecta el interceptor de Axios
 * (client.ts); este service NO lo toca. La ruta `vehicles` NO esta en la
 * OPERATOR_WHITELIST: es tenant-scoped post-login, igual que `users`/`generators`,
 * asi que el interceptor le adjunta el operador activo.
 */

/**
 * GET /api/v1/vehicles. Vehiculos del operador activo. Doble desempaquetado:
 * Axios envuelve en `response.data`, el back en `{ data: [...] }`
 * (VehicleResource::collection) -> el array real esta en `response.data.data`.
 */
export async function listVehicles(): Promise<VehicleListItem[]> {
  const response = await apiClient.get<{ data: VehicleListItem[] }>(apiRoutes.vehicles)
  return response.data.data
}

/** GET /api/v1/vehicles/{uuid}. Detalle (JsonResource simple -> response.data.data). */
export async function getVehicle(uuid: string): Promise<VehicleDetail> {
  const response = await apiClient.get<{ data: VehicleDetail }>(`${apiRoutes.vehicles}/${uuid}`)
  return response.data.data
}

/** POST /api/v1/vehicles. Alta (201). Devuelve el detalle creado. */
export async function createVehicle(payload: VehicleCreatePayload): Promise<VehicleDetail> {
  const response = await apiClient.post<{ data: VehicleDetail }>(apiRoutes.vehicles, payload)
  return response.data.data
}

/** PUT /api/v1/vehicles/{uuid}. Edicion. Devuelve el detalle actualizado. */
export async function updateVehicle(
  uuid: string,
  payload: VehicleUpdatePayload,
): Promise<VehicleDetail> {
  const response = await apiClient.put<{ data: VehicleDetail }>(
    `${apiRoutes.vehicles}/${uuid}`,
    payload,
  )
  return response.data.data
}
