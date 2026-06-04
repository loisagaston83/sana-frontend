import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { PlantListItem } from '../types/plant'

/**
 * Service de gestion de plantas de tratamiento (U-1a). Wrapper HTTP puro sobre el
 * cliente compartido. El header X-Operator-Id lo inyecta el interceptor de Axios
 * (client.ts); este service NO lo toca. La ruta `plants` NO esta en la
 * OPERATOR_WHITELIST: es tenant-scoped post-login, igual que los demas verticales.
 */

/**
 * GET /api/v1/plants. Plantas del operador activo. Doble desempaquetado:
 * Axios envuelve en `response.data`, el back en `{ data: [...] }`
 * (PlantResource::collection) -> el array real esta en `response.data.data`.
 */
export async function listPlants(): Promise<PlantListItem[]> {
  const response = await apiClient.get<{ data: PlantListItem[] }>(apiRoutes.plants)
  return response.data.data
}
