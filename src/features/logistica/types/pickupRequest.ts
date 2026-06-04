/** Estados de una solicitud de recolección. */
export type PickupRequestStatus = 'pending' | 'assigned' | 'cancelled'

/** Urgencia de la solicitud. */
export type PickupRequestUrgency = 'normal' | 'urgent'

/** Item del listado (PickupRequestResource). No hay endpoint de detalle. */
export interface PickupRequestListItem {
  uuid: string
  sucursal: { uuid: string; alias: string } | null
  urgency: PickupRequestUrgency
  preferred_window: string | null
  notes: string | null
  status: PickupRequestStatus
  assigned_route_uuid: string | null
  created_at: string | null
}

/** Payload de alta (POST /pickup-requests). */
export interface PickupRequestCreatePayload {
  sucursal_uuid: string
  urgency?: PickupRequestUrgency
  preferred_window?: string | null
  notes?: string | null
}
