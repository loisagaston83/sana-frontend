import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { GeneratorListItem } from '../types/generator'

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
