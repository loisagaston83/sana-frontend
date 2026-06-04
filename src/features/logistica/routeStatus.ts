import type { RouteStatus } from './types/route'

/** Etiquetas en español para los estados de Route (máquina ADR-0023). */
export const ROUTE_STATUS_LABELS: Record<RouteStatus, string> = {
  draft: 'Borrador',
  published: 'Publicada',
  in_progress: 'En curso',
  completed: 'Completada',
  closed: 'Cerrada',
}

/** Clases Tailwind del badge por estado. */
export const ROUTE_STATUS_BADGE: Record<RouteStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  closed: 'bg-gray-200 text-gray-500',
}
