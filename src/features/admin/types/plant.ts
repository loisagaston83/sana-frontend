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
