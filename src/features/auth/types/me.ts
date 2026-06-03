import type { Operator } from './operator'

/**
 * Tipos del contrato de identidad post-login (SANA-1, U2).
 *
 * IMPORTANTE: son tipos SEPARADOS del `User` de login (types/user.ts).
 * El back usa dos identificadores del mismo usuario: `uuid` en POST /login
 * y `id` numerico en GET /me. NO se fusionan ni se renombra el User de login
 * (contrato de login cerrado). Inconsistencia de contrato registrada como
 * deuda del back (ver tasks.md).
 *
 * Forma real del back (verificada):
 * - GET /me          -> CON envelope: { data: { id, name, email, operators[] } }
 * - GET /me/context  -> PLANO (sin envelope): { roles[], permissions[] }
 */

/**
 * Identidad devuelta por GET /me. Identifica al usuario por `id` numerico
 * (distinto del User de login, que usa `uuid`).
 */
export interface MeUser {
  id: number
  name: string
  email: string
  operators: Operator[]
}

/** GET /me -> con envelope `data`. */
export interface MeResponse {
  data: MeUser
}

/**
 * GET /me/context -> respuesta PLANA (sin envelope `data`).
 * Cada permiso tiene la forma 'recurso.accion' (ej. 'user.view').
 */
export interface MeContextResponse {
  roles: string[]
  permissions: string[]
}
