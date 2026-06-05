import { db, type PendingPhoto, type PendingPickup, type PendingStatus } from './db'
import type { CreatePickupPayload } from '../types/pickup'

/**
 * Cola local de recolecciones (SANA-4, ADR-0006). Primitivas sobre el store Dexie que la
 * lógica de sync (US3) usa para encolar capturas offline, reintentarlas al volver la
 * señal y reflejar su estado. Idempotente por `uuid` de cliente: `put` reemplaza la
 * misma captura, nunca duplica.
 */

/** Encola (o reemplaza) una recolección capturada, en estado pending. */
export async function enqueuePickup(
  payload: CreatePickupPayload,
  photo: PendingPhoto | null,
): Promise<void> {
  await db.pendingPickups.put({
    uuid: payload.uuid,
    payload,
    photo,
    status: 'pending',
    error: null,
    createdAt: Date.now(),
    syncedAt: null,
  })
}

/** Todas las capturas en la cola, en orden de captura (las más viejas primero). */
export function allPickups(): Promise<PendingPickup[]> {
  return db.pendingPickups.orderBy('createdAt').toArray()
}

/** Capturas todavía no sincronizadas (pending / syncing / conflict). */
export function unsyncedPickups(): Promise<PendingPickup[]> {
  return db.pendingPickups.where('status').notEqual('synced').sortBy('createdAt')
}

/** Cantidad de capturas sin sincronizar (para badges/estado del turno). */
export function pendingCount(): Promise<number> {
  return db.pendingPickups.where('status').notEqual('synced').count()
}

/**
 * Timestamp (epoch ms) de la captura sin sincronizar más antigua, o null si no hay.
 * Lo usa el banner de “hay recolecciones sin sincronizar hace +24h” (FR-012).
 */
export async function oldestUnsyncedAt(): Promise<number | null> {
  const rows = await unsyncedPickups()
  return rows.length > 0 ? (rows[0]?.createdAt ?? null) : null
}

/** Cambia el estado de una captura (con error opcional para 'conflict'). */
export async function setStatus(
  uuid: string,
  status: PendingStatus,
  error: string | null = null,
): Promise<void> {
  const patch: Partial<PendingPickup> = { status, error }
  if (status === 'synced') patch.syncedAt = Date.now()
  await db.pendingPickups.update(uuid, patch)
}

/** Quita una captura de la cola (p. ej. tras confirmarse sincronizada). */
export async function removePickup(uuid: string): Promise<void> {
  await db.pendingPickups.delete(uuid)
}
