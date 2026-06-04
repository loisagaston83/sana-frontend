import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { DriverListItem } from '../types/driver'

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
