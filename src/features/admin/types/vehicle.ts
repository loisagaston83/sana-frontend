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
