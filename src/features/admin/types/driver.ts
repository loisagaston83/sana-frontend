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
