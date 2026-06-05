import { computed } from 'vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

/**
 * Permisos de UI del Recolector (SANA-4). La UI condiciona por PERMISO, nunca por rol
 * (CLAUDE.md). La autorización dura ya la hace el guard de ruta + el back; este
 * composable expone los `computed` para mostrar/ocultar acciones en pantalla.
 */
export function useRecolectorPermissions() {
  const auth = useAuthStore()

  return {
    canViewOwnRoute: computed(() => auth.can('route.view_own')),
    canCompletePickup: computed(() => auth.can('pickup.complete')),
  }
}
