/**
 * Item de la grilla de plantas de tratamiento (U-1a). Matchea el contrato de
 * GET /api/v1/plants -> { data: [ { uuid, name, address_city, address_province,
 * active }, ... ] } (PlantResource del back). Shape plano.
 *
 * Plant usa `active` boolean (no enum status): la grilla lo muestra como Si/No.
 */
export interface PlantListItem {
  uuid: string
  name: string
  address_city: string
  address_province: string
  active: boolean
}

/**
 * Detalle de planta (GET/POST/PUT). Matchea PlantDetailResource del back: direccion
 * completa + coordenadas + active + timestamps. lat/long viajan como string decimal
 * en la respuesta; timestamps ISO 8601.
 */
export interface PlantDetail {
  uuid: string
  name: string
  address_street: string
  address_number: string
  address_city: string
  address_province: string
  latitude: string
  longitude: string
  active: boolean
  created_at: string | null
  updated_at: string | null
}

/**
 * Payload de ALTA (POST /api/v1/plants). lat/long viajan como number. active
 * opcional (default true en el back).
 */
export interface PlantCreatePayload {
  name: string
  address_street: string
  address_number: string
  address_city: string
  address_province: string
  latitude: number
  longitude: number
  active?: boolean
}

/** Payload de EDICION (PUT /api/v1/plants/{uuid}). Parcial; active editable. */
export type PlantUpdatePayload = Partial<PlantCreatePayload>
