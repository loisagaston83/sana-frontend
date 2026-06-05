/**
 * Tipos de la PWA del Recolector (SANA-4). Matchean el ChoferRouteResource del back
 * (F1, GET /me/route-today): la ruta del día del chofer con paradas en orden, tipos de
 * residuo esperados por sucursal (P60), responsables habilitados, talonario y catálogo.
 */

/** Tipo de residuo (catálogo + esperado por sucursal). */
export interface ResidueTypeRef {
  uuid: string
  code: string
  name: string
}

/** Responsable habilitado a firmar el troquel en una sucursal. */
export interface ResponsibleRef {
  uuid: string
  name: string
}

/** Sucursal de una parada, con todo lo necesario para operar. */
export interface ChoferStopSucursal {
  uuid: string
  alias: string
  address: string
  latitude: string
  longitude: string
  pickup_window: string | null
  expected_residue_types: ResidueTypeRef[]
  responsibles: ResponsibleRef[]
}

/** Parada de la ruta del día (en orden de visita). */
export interface ChoferStop {
  uuid: string
  sequence_order: number
  sucursal: ChoferStopSucursal | null
}

/** Ruta publicada/en curso del día del chofer. */
export interface ChoferRoute {
  uuid: string
  scheduled_at: string | null
  status: 'published' | 'in_progress'
  plant: { uuid: string; name: string } | null
  vehicle: { uuid: string; plate: string } | null
  stops: ChoferStop[]
}

/** Etiqueta del talonario asignada al chofer. */
export interface PickupTagRef {
  code: string
  status: string
}

/** Payload completo de inicio de turno (F1). */
export interface RouteToday {
  route: ChoferRoute
  pickup_tags: PickupTagRef[]
  residue_types: ResidueTypeRef[]
}
