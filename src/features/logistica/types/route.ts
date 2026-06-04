/**
 * Tipos del módulo de planificación de rutas (SANA-3). Matchean los Resources del
 * back: RouteResource (listado) y RouteDetailResource (detalle). Actor: Administrativo.
 */

/** Estados de la máquina de Route (ADR-0023). */
export type RouteStatus = 'draft' | 'published' | 'in_progress' | 'completed' | 'closed'

/** Referencia mínima embebida (plant/driver/vehicle) en las respuestas de Route. */
export interface RouteRef {
  uuid: string
  name?: string
  plate?: string
}

/**
 * Item de la grilla de rutas. Matchea RouteResource:
 * { uuid, scheduled_at, status, plant{uuid,name}, driver{uuid,name}|null,
 *   vehicle{uuid,plate}|null, stops_count, from_template, published_at }.
 */
export interface RouteListItem {
  uuid: string
  scheduled_at: string | null
  status: RouteStatus
  plant: RouteRef | null
  driver: RouteRef | null
  vehicle: RouteRef | null
  stops_count: number
  from_template: boolean
  published_at: string | null
}

/** Parada de una ruta (RouteDetailResource.stops[]). */
export interface RouteStop {
  uuid: string
  sequence_order: number
  estimated_duration_min: number | null
  sucursal: {
    uuid: string
    alias: string
    latitude: string
    longitude: string
    pickup_window: string | null
  } | null
}

/** Detalle de ruta (RouteDetailResource). */
export interface RouteDetail {
  uuid: string
  scheduled_at: string | null
  status: RouteStatus
  from_template: boolean
  template_uuid: string | null
  plant: RouteRef | null
  driver: RouteRef | null
  vehicle: RouteRef | null
  notes: string | null
  published_at: string | null
  started_at: string | null
  completed_at: string | null
  closed_at: string | null
  stops: RouteStop[]
  created_at: string | null
  updated_at: string | null
}

/** Parada en el payload de alta/sync (uuid de sucursal + orden). */
export interface RouteStopPayload {
  sucursal_uuid: string
  sequence_order: number
  estimated_duration_min?: number | null
}

/**
 * Parada en edición dentro del StopPicker: incluye `alias` para mostrar en la UI.
 * Al enviar al back se mapea a RouteStopPayload (se descarta `alias`).
 */
export interface StopDraft {
  sucursal_uuid: string
  alias: string
  sequence_order: number
}

/** Payload de alta (POST /routes). status no se envía (nace draft en el back). */
export interface RouteCreatePayload {
  plant_uuid: string
  scheduled_at: string
  driver_uuid?: string | null
  vehicle_uuid?: string | null
  notes?: string | null
  stops?: RouteStopPayload[]
}

/** Payload de edición (PATCH /routes/{uuid}). Parcial; sólo en draft. */
export type RouteUpdatePayload = Partial<Omit<RouteCreatePayload, 'stops'>>
