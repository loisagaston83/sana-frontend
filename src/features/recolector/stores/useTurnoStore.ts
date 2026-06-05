import { defineStore } from 'pinia'
import { isAxiosError } from 'axios'
import { getRouteToday } from '../service/recolectorApi'
import type { ChoferStop, RouteToday } from '../types/ruta'

/**
 * Store del turno del Recolector (SANA-4). Cachea la ruta del día (F1) para que la vista
 * de ruta y la de parada compartan los datos sin re-fetchear, y lleva en memoria las
 * paradas ya completadas en la sesión (feedback de avance). La sesión vive en la cookie
 * del back; acá no se persiste nada sensible.
 *
 * `loadState` distingue los estados de F1: none (404 sin ruta) y offline (sin red) de un
 * error genérico, para que la UI muestre el mensaje correcto.
 */
type LoadState = 'idle' | 'loading' | 'ready' | 'none' | 'offline' | 'error'

export const useTurnoStore = defineStore('turno', {
  state: () => ({
    routeToday: null as RouteToday | null,
    loadState: 'idle' as LoadState,
    completedStops: [] as string[],
  }),
  getters: {
    stops: (state): ChoferStop[] => state.routeToday?.route.stops ?? [],
    tagCodes: (state): string[] => state.routeToday?.pickup_tags.map((t) => t.code) ?? [],
  },
  actions: {
    /** Descarga la ruta del día si no está cargada (o forzando). */
    async load(force = false): Promise<void> {
      if (this.loadState === 'ready' && !force) return
      this.loadState = 'loading'
      try {
        this.routeToday = await getRouteToday()
        this.loadState = 'ready'
      } catch (e) {
        this.routeToday = null
        if (isAxiosError(e)) {
          if (!e.response) this.loadState = 'offline'
          else if (e.response.status === 404) this.loadState = 'none'
          else this.loadState = 'error'
        } else {
          this.loadState = 'error'
        }
      }
    },
    findStop(stopUuid: string): ChoferStop | null {
      return this.routeToday?.route.stops.find((s) => s.uuid === stopUuid) ?? null
    },
    isCompleted(stopUuid: string): boolean {
      return this.completedStops.includes(stopUuid)
    },
    markCompleted(stopUuid: string): void {
      if (!this.completedStops.includes(stopUuid)) this.completedStops.push(stopUuid)
    },
  },
})
