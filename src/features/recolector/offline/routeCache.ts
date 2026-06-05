import { db } from './db'
import type { RouteToday } from '../types/ruta'

/**
 * Cache local de la ruta del día (SANA-4, ADR-0006). F1 guarda acá la ruta descargada
 * para que el chofer la siga viendo sin señal durante el turno. Única fila (id fijo).
 */
const CURRENT = 'current'

/** Guarda/reemplaza la ruta del día en la cache local. */
export async function cacheRoute(data: RouteToday): Promise<void> {
  await db.routeCache.put({ id: CURRENT, data, cachedAt: Date.now() })
}

/** Devuelve la ruta del día cacheada, o null si no hay. */
export async function getCachedRoute(): Promise<RouteToday | null> {
  const row = await db.routeCache.get(CURRENT)
  return row?.data ?? null
}

/** Limpia la cache de la ruta (p. ej. al cerrar sesión / cambiar de turno). */
export async function clearCachedRoute(): Promise<void> {
  await db.routeCache.delete(CURRENT)
}
