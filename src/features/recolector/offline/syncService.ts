import { isAxiosError } from 'axios'
import { createPickup, uploadPickupAttachment } from '../service/recolectorApi'
import { db } from './db'
import { setStatus, unsyncedPickups } from './pickupQueue'

/**
 * Sincronización de la cola offline (SANA-4, US3). Reintenta las capturas pendientes
 * contra el back de forma idempotente (mismo uuid de cliente → el back devuelve el
 * registro existente, no duplica — ADR-0007). Distingue:
 *
 *  - sin red (error sin response): queda 'pending' para reintentar cuando vuelva la señal.
 *  - error de negocio del back (409/422: tag_used, immutable, caa_expired): se marca
 *    'conflict' para revisión, SIN frenar el resto de la cola (FR-013).
 *
 * La foto (Blob) se reconstruye como File para la subida multipart.
 */

/** Sincroniza UNA captura por uuid. No lanza: el resultado queda en su `status`. */
export async function syncOne(uuid: string): Promise<void> {
  const entry = await db.pendingPickups.get(uuid)
  if (!entry || entry.status === 'synced') return

  await setStatus(uuid, 'syncing')
  try {
    const pickup = await createPickup(entry.payload)

    if (entry.photo) {
      const file = new File([entry.photo.blob], 'foto.jpg', {
        type: entry.photo.blob.type || 'image/jpeg',
      })
      await uploadPickupAttachment(pickup.uuid, {
        uuid: entry.photo.uuid,
        type: entry.photo.type,
        file,
      })
    }

    await setStatus(uuid, 'synced')
  } catch (e) {
    if (isAxiosError(e) && !e.response) {
      // Sin conexión: se reintenta en la próxima pasada.
      await setStatus(uuid, 'pending')
    } else if (isAxiosError(e) && e.response) {
      const code = (e.response.data as { code?: string } | undefined)?.code
      await setStatus(uuid, 'conflict', code ?? `http_${e.response.status}`)
    } else {
      await setStatus(uuid, 'pending')
    }
  }
}

/**
 * Sincroniza todas las capturas no sincronizadas, en orden de captura. Saltea las que
 * están en 'conflict' (requieren intervención; no se reintentan en el loop).
 */
export async function syncAll(): Promise<void> {
  const rows = await unsyncedPickups()
  for (const entry of rows) {
    if (entry.status === 'conflict') continue
    await syncOne(entry.uuid)
  }
}
