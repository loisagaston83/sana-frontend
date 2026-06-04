/**
 * resolveLanding (T023): mapea los roles del usuario a su path de aterrizaje post-login.
 * landing.ts es el UNICO lector de roles del front (exento del perimetro Art. VIII);
 * resolveLanding en si es PURA (recibe roles), testeable sin Pinia (T022).
 *
 * Orden de tabla, primer match gana (multi-rol). Sin match -> /403 (fallback).
 * Strings de rol verbatim del back (RoleSeeder + effectiveRoleNames).
 */
const LANDING: ReadonlyArray<readonly [string, string]> = [
  ['super-admin', '/'],
  ['Administrativo', '/'],
  ['Recolector', '/recolector'],
  ['Operador', '/planta'],
  ['Gerencia', '/gerencia'],
  ['Generador', '/portal'],
]

export function resolveLanding(roles: string[]): string {
  const hit = LANDING.find(([rol]) => roles.includes(rol))
  return hit ? hit[1] : '/403'
}

import type { useAuthStore } from './stores/useAuthStore'

/**
 * Envoltorio que lee store.roles (acceso confinado a este archivo, exento del
 * perimetro Art. VIII) y delega en resolveLanding. El caller post-login (T024)
 * lo invoca sin tocar .roles. STUB del RED -> devuelve '' (rojo por asercion).
 */
export function landingForCurrentUser(_store: ReturnType<typeof useAuthStore>): string {
  return ''
}
