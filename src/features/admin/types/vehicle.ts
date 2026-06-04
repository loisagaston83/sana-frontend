/**
 * Estado del vehiculo en el back (enum `vehicles.status`). Tipo nombrado para reuso
 * (VehicleListItem). Se muestra CRUDO en la grilla, igual que el status de Users y
 * Generators; la i18n de estados es deuda de presentacion futura.
 */
export type VehicleStatus = 'active' | 'in_maintenance' | 'retired'

/** Tipo de vehiculo (enum `vehicles.vehicle_type`). */
export type VehicleType = 'pickup' | 'truck_small' | 'truck_medium' | 'truck_large'

/**
 * Item de la grilla de vehiculos (U-1a). Matchea el contrato de
 * GET /api/v1/vehicles -> { data: [ { uuid, plate, brand, model, year, vehicle_type,
 * max_capacity_kg, status }, ... ] } (VehicleResource del back). Shape plano.
 *
 * max_capacity_kg viaja como string: la columna es decimal(8,2) y el modelo NO la
 * castea, asi que Eloquent la serializa como string (p. ej. "4500.00"). year es
 * number (smallInteger).
 */
export interface VehicleListItem {
  uuid: string
  plate: string
  brand: string
  model: string
  year: number
  vehicle_type: VehicleType
  max_capacity_kg: string
  status: VehicleStatus
}

/** Estados de residuo que un vehiculo puede transportar (allowed_states). */
export type AllowedState = 'solid' | 'liquid' | 'both'

/**
 * Detalle de vehiculo (GET/POST/PUT). Matchea VehicleDetailResource del back: todos
 * los campos + capacidades (allowed_states) + documentacion regulatoria + timestamps.
 * Fechas date-only ('YYYY-MM-DD'); timestamps ISO 8601. max_capacity_kg es string
 * decimal en la respuesta.
 */
export interface VehicleDetail {
  uuid: string
  plate: string
  brand: string
  model: string
  year: number
  vehicle_type: VehicleType
  max_capacity_kg: string
  allowed_states: AllowedState[] | null
  caa_number: string | null
  caa_expires_at: string | null
  insurance_expires_at: string | null
  vtv_expires_at: string | null
  status: VehicleStatus
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Payload de ALTA (POST /api/v1/vehicles). SIN status (nace 'active' en el back).
 * max_capacity_kg y year viajan como number.
 */
export interface VehicleCreatePayload {
  plate: string
  brand: string
  model: string
  year: number
  vehicle_type: VehicleType
  max_capacity_kg: number
  allowed_states?: AllowedState[]
  caa_number?: string | null
  caa_expires_at?: string | null
  insurance_expires_at?: string | null
  vtv_expires_at?: string | null
  notes?: string | null
}

/** Payload de EDICION (PUT /api/v1/vehicles/{uuid}). Parcial; status SI editable. */
export type VehicleUpdatePayload = Partial<VehicleCreatePayload> & {
  status?: VehicleStatus
}
