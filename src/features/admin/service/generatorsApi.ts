import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type {
  GeneratorCreatePayload,
  GeneratorDetail,
  GeneratorListItem,
  GeneratorUpdatePayload,
} from '../types/generator'

/**
 * Service de gestion de generadores (U-1a). Wrapper HTTP puro sobre el cliente
 * compartido. El header X-Operator-Id lo inyecta el interceptor de Axios
 * (client.ts); este service NO lo toca. La ruta `generators` NO esta en la
 * OPERATOR_WHITELIST: es tenant-scoped post-login, igual que `users`, asi que
 * el interceptor le adjunta el operador activo.
 */

/**
 * GET /api/v1/generators. Generadores del operador activo. Doble desempaquetado:
 * Axios envuelve en `response.data`, el back en `{ data: [...] }`
 * (GeneratorResource::collection) -> el array real esta en `response.data.data`.
 */
export async function listGenerators(): Promise<GeneratorListItem[]> {
  const response = await apiClient.get<{ data: GeneratorListItem[] }>(apiRoutes.generators)
  return response.data.data
}

/** GET /api/v1/generators/{uuid}. Detalle (JsonResource simple -> response.data.data). */
export async function getGenerator(uuid: string): Promise<GeneratorDetail> {
  const response = await apiClient.get<{ data: GeneratorDetail }>(`${apiRoutes.generators}/${uuid}`)
  return response.data.data
}

/** POST /api/v1/generators. Alta (201). Devuelve el detalle creado. */
export async function createGenerator(payload: GeneratorCreatePayload): Promise<GeneratorDetail> {
  const response = await apiClient.post<{ data: GeneratorDetail }>(apiRoutes.generators, payload)
  return response.data.data
}

/** PUT /api/v1/generators/{uuid}. Edicion. Devuelve el detalle actualizado. */
export async function updateGenerator(
  uuid: string,
  payload: GeneratorUpdatePayload,
): Promise<GeneratorDetail> {
  const response = await apiClient.put<{ data: GeneratorDetail }>(
    `${apiRoutes.generators}/${uuid}`,
    payload,
  )
  return response.data.data
}
