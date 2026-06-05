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
 * POST /api/v1/pickups/{uuid}/attachments — sube la foto del retiro (multipart).
 *
 * El cliente compartido tiene `Content-Type: application/json` por default de instancia.
 * Si no lo overrideamos, el transformRequest de axios ve ese content-type y serializa el
 * FormData a JSON (el File se pierde como `{}` → 422 "file required"). Forzando
 * `multipart/form-data` acá, axios preserva el FormData y su adapter deja que el browser
 * fije el Content-Type con el boundary correcto.
 */
export async function uploadPickupAttachment(
  pickupUuid: string,
  input: { uuid: string; type: string; file: File },
): Promise<void> {
  const form = new FormData()
  form.append('uuid', input.uuid)
  form.append('type', input.type)
  form.append('file', input.file)

  await apiClient.post(`${apiRoutes.pickups}/${pickupUuid}/attachments`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
