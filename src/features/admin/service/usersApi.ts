import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { UserListItem } from '../types/user'

/**
 * Service de gestion de usuarios (U-1a). Wrapper HTTP puro sobre el cliente
 * compartido. El header X-Operator-Id lo inyecta el interceptor de Axios
 * (client.ts); este service NO lo toca.
 */

/**
 * GET /api/v1/users. Miembros activos del operador activo. Doble desempaquetado:
 * Axios envuelve en `response.data`, el back en `{ data: [...] }`
 * (UserManagementResource::collection) -> el array real esta en `response.data.data`.
 */
export async function listUsers(): Promise<UserListItem[]> {
  const response = await apiClient.get<{ data: UserListItem[] }>(apiRoutes.users)
  return response.data.data
}
