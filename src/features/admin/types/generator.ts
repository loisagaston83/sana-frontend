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

/**
 * Detalle de generador (GET/POST/PUT). Matchea GeneratorDetailResource del back:
 * todos los campos de dominio + status/auditoria de estado + timestamps. Fechas
 * caa_* date-only ('YYYY-MM-DD'); status_changed_at + timestamps ISO 8601.
 */
export interface GeneratorDetail {
  uuid: string
  business_name: string
  cuit: string
  category: GeneratorCategory
  size: GeneratorSize
  sector: GeneratorSector
  opds_registration: string | null
  municipal_license: string | null
  sisa_code: string | null
  caa_number: string | null
  caa_issued_at: string | null
  caa_expires_at: string | null
  status: GeneratorStatus
  status_changed_at: string | null
  status_reason: string | null
  notes: string | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Payload de ALTA (POST /api/v1/generators). SIN status (nace 'prospect' en el back;
 * la transicion es via generator.activate, fuera del alta).
 */
export interface GeneratorCreatePayload {
  business_name: string
  cuit: string
  category: GeneratorCategory
  size: GeneratorSize
  sector: GeneratorSector
  opds_registration?: string | null
  municipal_license?: string | null
  sisa_code?: string | null
  caa_number?: string | null
  caa_issued_at?: string | null
  caa_expires_at?: string | null
  notes?: string | null
}

/** Payload de EDICION (PUT /api/v1/generators/{uuid}). Parcial; status NO editable aca. */
export type GeneratorUpdatePayload = Partial<GeneratorCreatePayload>
