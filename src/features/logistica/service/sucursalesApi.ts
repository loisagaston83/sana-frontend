import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { SucursalListItem } from '../types/sucursal'

/**
 * Service de lectura de sucursales (parte del agregado Generator). Consume el endpoint
 * del back `GET /generators/{uuid}/sucursales`. Usado por el selector de paradas.
 */
export async function listSucursalesByGenerator(
  generatorUuid: string,
): Promise<SucursalListItem[]> {
  const response = await apiClient.get<{ data: SucursalListItem[] }>(
    `${apiRoutes.generators}/${generatorUuid}/sucursales`,
  )
  return response.data.data
}
