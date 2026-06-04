/**
 * Estado del generador en el back (enum `generators.status`). Tipo nombrado para
 * reuso (GeneratorListItem). Se muestra CRUDO en la grilla, igual que el status de
 * Users; la i18n de estados es deuda de presentacion futura.
 */
export type GeneratorStatus = 'prospect' | 'active' | 'suspended' | 'inactive'

/** Categoria del generador (enum `generators.category`). */
export type GeneratorCategory =
  | 'hospital'
  | 'clinic'
  | 'lab'
  | 'office'
  | 'pharmacy'
  | 'vet'
  | 'other'

/** Tamanio del generador (enum `generators.size`). */
export type GeneratorSize = 'large' | 'medium' | 'small'

/** Sector del generador (enum `generators.sector`). */
export type GeneratorSector = 'public' | 'private'

/**
 * Item de la grilla de generadores (U-1a). Matchea el contrato de
 * GET /api/v1/generators -> { data: [ { uuid, business_name, cuit, category, size,
 * sector, status }, ... ] } (GeneratorResource del back). Shape plano, sin
 * satelites. La grilla muestra business_name/cuit/category/status; size y sector
 * viajan en el tipo (contrato completo) pero se reservan para el detalle futuro.
 */
export interface GeneratorListItem {
  uuid: string
  business_name: string
  cuit: string
  category: GeneratorCategory
  size: GeneratorSize
  sector: GeneratorSector
  status: GeneratorStatus
}
