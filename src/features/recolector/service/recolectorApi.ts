import { apiClient } from '@/api'
import { apiRoutes } from '@/config/api.routes'
import type { RouteToday } from '../types/ruta'
import type { CreatePickupPayload, PickupResponse } from '../types/pickup'

/**
 * Service de la PWA del Recolector (SANA-4). Wrapper HTTP puro sobre el cliente
 * compartido; el header X-Operator-Id lo inyecta el interceptor de Axios. Doble
 * desempaquetado: Axios (response.data) + back ({ data }).
 */

/**
 * GET /api/v1/me/route-today (F1) — ruta publicada del día del chofer autenticado +
 * maestros para operar. 404 (code route.none_today) cuando no tiene ruta hoy.
 */
export async function getRouteToday(): Promise<RouteToday> {
  const response = await apiClient.get<{ data: RouteToday }>(apiRoutes.meRouteToday)
  return response.data.data
}

/**
 * POST /api/v1/pickups (F2) — sincroniza un pickup completado. Idempotente por el uuid
 * de cliente; el código TRQ lo asigna el back de forma asíncrona (queda null acá).
 */
export async function createPickup(payload: CreatePickupPayload): Promise<PickupResponse> {
  const response = await apiClient.post<{ data: PickupResponse }>(apiRoutes.pickups, payload)
  return response.data.data
}

/**
 * POST /api/v1/pickups/{uuid}/attachments — sube la foto del retiro (multipart). axios
 * detecta el FormData y fija el Content-Type con boundary; no se setea a mano.
 */
export async function uploadPickupAttachment(
  pickupUuid: string,
  input: { uuid: string; type: string; file: File },
): Promise<void> {
  const form = new FormData()
  form.append('uuid', input.uuid)
  form.append('type', input.type)
  form.append('file', input.file)

  await apiClient.post(`${apiRoutes.pickups}/${pickupUuid}/attachments`, form)
}
