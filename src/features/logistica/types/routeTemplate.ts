import type { RouteStopPayload } from './route'

/** Recurrencia de la plantilla. En el MVP sólo 'weekly' (S35). */
export interface Recurrence {
  freq: 'weekly'
  days_of_week: number[]
}

/** Referencia mínima a la planta destino. */
export interface TemplatePlantRef {
  uuid: string
  name: string
}

/** Item de la grilla de plantillas (RouteTemplateResource). */
export interface RouteTemplateListItem {
  uuid: string
  name: string
  plant: TemplatePlantRef | null
  recurrence: Recurrence
  active: boolean
  stops_count: number
}

/** Parada de la plantilla (RouteTemplateDetailResource.stops[]). */
export interface RouteTemplateStop {
  uuid: string
  sequence_order: number
  estimated_duration_min: number | null
  sucursal: { uuid: string; alias: string } | null
}

/** Detalle de plantilla (RouteTemplateDetailResource). */
export interface RouteTemplateDetail {
  uuid: string
  name: string
  plant: TemplatePlantRef | null
  recurrence: Recurrence
  active: boolean
  stops: RouteTemplateStop[]
  created_at: string | null
  updated_at: string | null
}

/** Payload de alta (POST /route-templates). */
export interface RouteTemplateCreatePayload {
  name: string
  plant_uuid: string
  recurrence: Recurrence
  active?: boolean
  stops?: RouteStopPayload[]
}

/** Payload de edición (PATCH /route-templates/{uuid}). Parcial; sin stops. */
export type RouteTemplateUpdatePayload = Partial<Omit<RouteTemplateCreatePayload, 'stops'>>
