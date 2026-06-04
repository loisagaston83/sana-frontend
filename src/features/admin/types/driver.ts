/**
 * Estado del chofer en el back (enum `drivers.status`). Tipo nombrado para reuso
 * (DriverListItem). Se muestra CRUDO en la grilla, igual que los demas verticales.
 */
export type DriverStatus = 'active' | 'on_leave' | 'inactive'

/**
 * Item de la grilla de choferes (U-1a). Matchea el contrato de
 * GET /api/v1/drivers -> { data: [ { uuid, first_name, last_name, dni, license_class,
 * license_expires_at, status }, ... ] } (DriverResource del back). Shape plano.
 *
 * license_expires_at viaja como fecha 'YYYY-MM-DD' (el back la serializa con
 * toDateString).
 */
export interface DriverListItem {
  uuid: string
  first_name: string
  last_name: string
  dni: string
  license_class: string
  license_expires_at: string
  status: DriverStatus
}

/** Dia de la semana (weekly_days_off). Matchea el enum validado por el back. */
export type WeekDay =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

/**
 * Detalle de chofer (GET/POST/PUT). Matchea DriverDetailResource del back: todos los
 * campos de dominio + user_uuid (persona vinculada) + timestamps. Fechas date-only
 * como 'YYYY-MM-DD'; timestamps ISO 8601.
 */
export interface DriverDetail {
  uuid: string
  user_uuid: string | null
  first_name: string
  last_name: string
  dni: string
  phone: string | null
  license_number: string
  license_class: string
  license_expires_at: string
  hazardous_training_cert: string | null
  hazardous_training_expires_at: string | null
  preferred_zone: string | null
  weekly_days_off: WeekDay[]
  status: DriverStatus
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Payload de ALTA (POST /api/v1/drivers). user_uuid es la persona (miembro activo del
 * operador). status NO se envia (nace 'active' en el back).
 */
export interface DriverCreatePayload {
  user_uuid: string
  first_name: string
  last_name: string
  dni: string
  phone?: string | null
  license_number: string
  license_class: string
  license_expires_at: string
  hazardous_training_cert?: string | null
  hazardous_training_expires_at?: string | null
  preferred_zone?: string | null
  weekly_days_off: WeekDay[]
  notes?: string | null
}

/**
 * Payload de EDICION (PUT /api/v1/drivers/{uuid}). SIN user_uuid (la persona es
 * inmutable). status SI editable. Parcial: solo se envian los campos cambiados.
 */
export type DriverUpdatePayload = Partial<Omit<DriverCreatePayload, 'user_uuid'>> & {
  status?: DriverStatus
}
