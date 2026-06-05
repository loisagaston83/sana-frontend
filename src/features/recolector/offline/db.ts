import Dexie, { type Table } from 'dexie'
import type { CreatePickupPayload } from '../types/pickup'
import type { RouteToday } from '../types/ruta'

/**
 * Base local (IndexedDB vía Dexie) de la PWA del Recolector (ADR-0006). Dos stores:
 *
 *  - `pendingPickups`: la COLA de recolecciones capturadas. La PK es el `uuid` de
 *    cliente del pickup (ADR-0007) → reencolar el mismo pickup no duplica, y el sync
 *    contra el back también es idempotente por ese uuid. La foto se guarda como Blob.
 *  - `routeCache`: la ruta del día descargada en F1, para operar sin señal durante el
 *    turno (clave fija 'current').
 *
 * El service worker cachea el app-shell; los DATOS del turno viven acá (no en el SW).
 */

/** Estado de una captura en la cola local. */
export type PendingStatus = 'pending' | 'syncing' | 'synced' | 'conflict'

/** Foto del retiro guardada en la cola (se reconstruye como File al sincronizar). */
export interface PendingPhoto {
  uuid: string
  type: string
  blob: Blob
}

/** Recolección capturada, pendiente de sincronizar (o ya sincronizada/en conflicto). */
export interface PendingPickup {
  uuid: string
  payload: CreatePickupPayload
  photo: PendingPhoto | null
  status: PendingStatus
  error: string | null
  createdAt: number
  syncedAt: number | null
}

/** Ruta del día cacheada para operar offline (única fila, id='current'). */
export interface CachedRoute {
  id: string
  data: RouteToday
  cachedAt: number
}

class RecolectorDB extends Dexie {
  pendingPickups!: Table<PendingPickup, string>
  routeCache!: Table<CachedRoute, string>

  constructor() {
    super('sana-recolector')
    this.version(1).stores({
      // PK uuid + índices por status (filtrar pendientes) y createdAt (orden/antigüedad).
      pendingPickups: 'uuid, status, createdAt',
      routeCache: 'id',
    })
  }
}

export const db = new RecolectorDB()
