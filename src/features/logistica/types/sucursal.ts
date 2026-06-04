/**
 * Item del listado de sucursales de un generador (GET /generators/{uuid}/sucursales).
 * Matchea SucursalResource del back. Usado por el selector de paradas (StopPicker).
 */
export interface SucursalListItem {
  uuid: string
  alias: string
  address_street: string
  address_number: string
  address_city: string
  address_province: string
  latitude: string
  longitude: string
  jurisdiction: string
  active: boolean
  responsibles_count: number
}
