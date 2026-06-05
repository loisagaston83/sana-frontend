import { defineStore } from 'pinia'
import { isAxiosError } from 'axios'
import { getRouteToday } from '../service/recolectorApi'
import type { ChoferStop, RouteToday } from '../types/ruta'
import type { CreatePickupPayload } from '../types/pickup'
import type { PendingPhoto, PendingPickup, PendingStatus } from '../offline/db'
import { allPickups, enqueuePickup } from '../offline/pickupQueue'
import { cacheRoute, getCachedRoute } from '../offline/routeCache'
import { syncAll, syncOne } from '../offline/syncService'

/**
 * Store del turno del Recolector (SANA-4, US1–US3). Orquesta:
 *  - la ruta del día (F1), cacheada en Dexie para verla sin señal;
 *  - la captura de recolecciones (F2): SIEMPRE encola en Dexie (offline-first, nunca se
 *    pierde) y dispara la sincronización; el estado por parada sale de la cola;
 *  - la sincronización (US3): reintento idempotente + estado sincronizada/pendiente/
 *    conflicto + antigüedad para el banner de +24h.
 *
 * La sesión vive en la cookie del back; acá no se persiste nada sensible (la cola y la
 * cache viven en IndexedDB vía Dexie, no en el store).
 */
type LoadState = 'idle' | 'loading' | 'ready' | 'none' | 'offline' | 'error'

const STALE_MS = 24 * 60 * 60 * 1000

export const useTurnoStore = defineStore('turno', {
  state: () => ({
    routeToday: null as RouteToday | null,
    loadState: 'idle' as LoadState,
    fromCache: false,
    queue: [] as PendingPickup[],
    syncing: false,
  }),
  getters: {
    stops: (state): ChoferStop[] => state.routeToday?.route.stops ?? [],
    tagCodes: (state): string[] => state.routeToday?.pickup_tags.map((t) => t.code) ?? [],
    unsynced: (state): PendingPickup[] => state.queue.filter((q) => q.status !== 'synced'),
    pendingCount(): number {
      return this.unsynced.length
    },
    oldestUnsyncedAt(): number | null {
      const times = this.unsynced.map((q) => q.createdAt)
      return times.length > 0 ? Math.min(...times) : null
    },
    hasStaleUnsynced(): boolean {
      const oldest = this.oldestUnsyncedAt
      return oldest !== null && Date.now() - oldest > STALE_MS
    },
  },
  actions: {
    /** Descarga la ruta del día; si no hay red, cae a la cache local (offline-first). */
    async load(force = false): Promise<void> {
      if (this.loadState === 'ready' && !force) {
        await this.refreshQueue()
        return
      }
      this.loadState = 'loading'
      try {
        this.routeToday = await getRouteToday()
        this.fromCache = false
        await cacheRoute(this.routeToday)
        this.loadState = 'ready'
      } catch (e) {
        const cached = await getCachedRoute()
        if (cached) {
          // Sin red pero con ruta cacheada del turno: se sigue operando offline.
          this.routeToday = cached
          this.fromCache = true
          this.loadState = 'ready'
        } else if (isAxiosError(e) && !e.response) {
          this.loadState = 'offline'
        } else if (isAxiosError(e) && e.response?.status === 404) {
          this.loadState = 'none'
        } else {
          this.loadState = 'error'
        }
      }
      await this.refreshQueue()
    },

    async refreshQueue(): Promise<void> {
      this.queue = await allPickups()
    },

    findStop(stopUuid: string): ChoferStop | null {
      return this.routeToday?.route.stops.find((s) => s.uuid === stopUuid) ?? null
    },

    /** Entrada de la cola correspondiente a una parada (match por sucursal). */
    entryForStop(stopUuid: string): PendingPickup | null {
      const stop = this.findStop(stopUuid)
      if (!stop?.sucursal) return null
      return this.queue.find((q) => q.payload.sucursal_uuid === stop.sucursal!.uuid) ?? null
    },

    isCompleted(stopUuid: string): boolean {
      return this.entryForStop(stopUuid) !== null
    },

    stopStatus(stopUuid: string): PendingStatus | null {
      return this.entryForStop(stopUuid)?.status ?? null
    },

    /**
     * Captura una recolección: la encola (offline-first) e intenta sincronizarla ya. No
     * lanza ante fallos de red/negocio — el resultado queda reflejado en el estado de la
     * captura, que se devuelve para el mensaje de confirmación.
     */
    async capture(
      payload: CreatePickupPayload,
      photo: PendingPhoto | null,
    ): Promise<PendingStatus> {
      await enqueuePickup(payload, photo)
      await syncOne(payload.uuid)
      await this.refreshQueue()
      return this.queue.find((q) => q.uuid === payload.uuid)?.status ?? 'pending'
    },

    /** Reintenta toda la cola pendiente (mount, evento online, botón "sincronizar"). */
    async sync(): Promise<void> {
      if (this.syncing) return
      this.syncing = true
      try {
        await syncAll()
      } finally {
        await this.refreshQueue()
        this.syncing = false
      }
    },
  },
})
