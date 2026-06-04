import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  PlantCreatePayload,
  PlantDetail,
  PlantListItem,
  PlantUpdatePayload,
} from '../types/plant'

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

/** GET /api/v1/plants/{uuid}. Detalle (JsonResource simple -> response.data.data). */
export async function getPlant(uuid: string): Promise<PlantDetail> {
  const response = await apiClient.get<{ data: PlantDetail }>(`${apiRoutes.plants}/${uuid}`)
  return response.data.data
}

/** POST /api/v1/plants. Alta (201). Devuelve el detalle creado. */
export async function createPlant(payload: PlantCreatePayload): Promise<PlantDetail> {
  const response = await apiClient.post<{ data: PlantDetail }>(apiRoutes.plants, payload)
  return response.data.data
}

/** PUT /api/v1/plants/{uuid}. Edicion. Devuelve el detalle actualizado. */
export async function updatePlant(uuid: string, payload: PlantUpdatePayload): Promise<PlantDetail> {
  const response = await apiClient.put<{ data: PlantDetail }>(
    `${apiRoutes.plants}/${uuid}`,
    payload,
  )
  return response.data.data
}
