import type { RouteLocationNormalized, NavigationGuardReturn } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

// Augmentacion del contrato de meta (D4a): vue-router tipa RouteMeta como
// indices unknown; declaramos las claves que el guard consume para que
// can()/canAny() reciban string/string[] sin romper tsc.
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    permission?: string
    anyPermission?: string[]
    shell?: boolean // (U6) ruta autenticada que se renderiza dentro de AppShell
  }
}

/**
 * Guard de autorizacion por permiso (T021). Pone en GREEN el RED de T019.
 * Reglas:
 *   - (B') ruta requiresAuth + !hydrated -> intenta hidratar (cierra refresh-bounce).
 *     try/catch: si no hay sesion, me() rechaza y cae al check de abajo (-> login).
 *   - requiresAuth + no autenticado -> { name: 'login' }
 *   - login + autenticado -> { name: 'home' } (regla portada del guard inline)
 *   - meta.permission via can(); meta.anyPermission via canAny(); falla -> { name: 'forbidden' }
 *   - decide por can/canAny, NUNCA por rol (FRONT-003)
 */
export async function authGuard(
  to: RouteLocationNormalized,
): Promise<NavigationGuardReturn> {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.hydrated) {
    try {
      await auth.hydrate()
    } catch {
      // sin sesion valida: el check de isAuthenticated de abajo redirige a login
    }
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'login' }
  if (to.name === 'login' && auth.isAuthenticated) return { name: 'home' }
  if (to.meta.permission && !auth.can(to.meta.permission)) return { name: 'forbidden' }
  if (to.meta.anyPermission && !auth.canAny(to.meta.anyPermission)) {
    return { name: 'forbidden' }
  }

  return undefined
}
