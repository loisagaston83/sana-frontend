import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { VehicleListItem } from '../types/vehicle'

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
