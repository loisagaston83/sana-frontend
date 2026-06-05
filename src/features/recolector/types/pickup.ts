/**
 * Tipos de captura de recolección (SANA-4, US2/F2). El `uuid` (del pickup y de cada
 * item) lo genera el CLIENTE (ADR-0007, idempotencia del sync). Matchean el contrato
 * pickups-sync.md (POST /pickups) y el PickupResource del back.
 */

/** Item de la captura (en el formulario, antes de enviar). */
export interface PickupItemDraft {
  residue_type_uuid: string
  bag_count: number | null
  declared_weight_kg: number | null
}

/** Item ya listo para enviar (con uuid de cliente). */
export interface PickupItemPayload {
  uuid: string
  residue_type_uuid: string
  bag_count: number
  declared_weight_kg: number
}

/** Payload de POST /api/v1/pickups (pickup completado capturado en campo). */
export interface CreatePickupPayload {
  uuid: string
  route_uuid: string
  sucursal_uuid: string
  responsible_uuid: string
  arrived_at: string
  arrived_lat: number | null
  arrived_lng: number | null
  completed_at: string
  completed_lat: number | null
  completed_lng: number | null
  signature_data: string
  tag_code: string
  items: PickupItemPayload[]
}

/** Respuesta del back (PickupResource). `code`/`troquel_pdf_url` se completan en el job. */
export interface PickupResponse {
  uuid: string
  status: string
  code: string | null
  troquel_pdf_url: string | null
}
