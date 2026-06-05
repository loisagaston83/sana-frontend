/** Jurisdicción de una sucursal (enum del back). */
export type Jurisdiction = 'nacional' | 'baires_provincia' | 'caba' | 'larioja' | 'otro'

/** Item del listado de sucursales de un generador (SucursalResource). */
export interface SucursalListItem {
  uuid: string
  alias: string
  address_city: string
  address_province: string
  jurisdiction: Jurisdiction
  active: boolean
  responsibles_count: number
}

/** Detalle de sucursal (SucursalDetailResource). lat/long como string decimal. */
export interface SucursalDetail {
  uuid: string
  generator_uuid: string | null
  alias: string
  address_street: string
  address_number: string
  address_apartment: string | null
  address_city: string
  address_province: string
  address_postal_code: string
  latitude: string
  longitude: string
  phone: string | null
  contact_email: string | null
  pickup_window: string | null
  special_instructions: string | null
  jurisdiction: Jurisdiction
  active: boolean
  created_at: string | null
  updated_at: string | null
}

/** Payload de alta (POST /generators/{uuid}/sucursales). lat/long como number. */
export interface SucursalCreatePayload {
  alias: string
  address_street: string
  address_number: string
  address_apartment?: string | null
  address_city: string
  address_province: string
  address_postal_code: string
  latitude: number
  longitude: number
  phone?: string | null
  contact_email?: string | null
  pickup_window?: string | null
  special_instructions?: string | null
  jurisdiction: Jurisdiction
  active?: boolean
}

/** Payload de edición (PATCH /sucursales/{uuid}). Parcial. */
export type SucursalUpdatePayload = Partial<SucursalCreatePayload>
