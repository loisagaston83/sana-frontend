import type { RouteLocationNormalized, NavigationGuardReturn } from 'vue-router'

/**
 * Guard de autorizacion por permiso (T021).
 * STUB no-op creado por el RED de T019 para que el spec compile (Path A, F-i).
 * Contrato que el GREEN debe cumplir:
 *   - no autenticado en ruta requiresAuth  -> { name: 'login' }
 *   - autenticado sin meta.permission       -> { name: 'forbidden' }  (ADR-0014: 403, no redirect a login)
 *   - autenticado con can(meta.permission)  -> undefined (pasa)
 *   - meta.anyPermission via canAny(list)
 *   - nunca lee el rol (FRONT-003): decide por can/canAny, no por roles
 *   - sesion valida + !hydrated -> await hydrate() ANTES de resolver (B+)
 * Hoy NO hace nada: por eso el RED falla por logica ausente.
 */
export async function authGuard(
  _to: RouteLocationNormalized,
): Promise<NavigationGuardReturn> {
  return undefined
}
