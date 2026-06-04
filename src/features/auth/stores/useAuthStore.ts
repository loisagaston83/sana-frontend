import { defineStore } from 'pinia'
import { useOperatorStore } from '@/shared/stores/operatorStore'
import * as authApi from '../service/authApi'
import type { User } from '../types/user'
import type { Operator } from '../types/operator'
import type { MeContextResponse } from '../types/me'

interface Credentials {
  email: string
  password: string
}

/**
 * Store de autenticacion (Sanctum cookie-based).
 *
 * Shape definitivo, acciones stub. Las acciones de IO (login, logout,
 * fetchMe) lanzan en E.2 porque el back todavia no expone los endpoints
 * (ver spec SANA-1, en borrador). Se completan en SANA-1.
 *
 * No se persiste: la sesion vive en la cookie HttpOnly del back
 * (Articulo III de la constitucion). El user se rehidrata via
 * fetchMe al iniciar la app.
 */
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    operators: [] as Operator[],
    roles: [] as string[],
    permissions: [] as string[],
    hydrated: false,
  }),
  getters: {
    isAuthenticated: (state): boolean => state.user !== null || state.hydrated, // (c) T018: sesion fresca o rehidratada
  },
  actions: {
    async login(credentials: Credentials): Promise<void> {
      // csrf→login→set-user. Sin try/catch: si csrf o login rechazan, el
      // error propaga a la LoginView (F3) y this.user queda null (guest).
      await authApi.getCsrfCookie()
      const user = await authApi.login(credentials)
      this.user = user
    },
    async logout(): Promise<void> {
      try {
        await authApi.logout()
      } catch {
        // best-effort: si el logout HTTP falla, igual limpiamos local. El interceptor 401
        // y el expiry de Sanctum cubren el lado server. El botón nunca debe atrapar al usuario.
      } finally {
        this.clear()
      }
    },
    async hydrate(): Promise<void> {
      if (this.hydrated) return // idempotente (T018): no re-fetchear /me si ya hidrato
      const me = await authApi.me()
      this.operators = me.operators
      if (me.operators.length === 1) {
        const only = me.operators[0]
        if (only) {
          const operatorStore = useOperatorStore()
          operatorStore.setActive(only.uuid) // FRONT-009 auto-fijado, ANTES de /me/context (T014)
          const context: MeContextResponse = await authApi.meContext()
          this.roles = context.roles
          this.permissions = context.permissions
        }
      }
      // operators.length !== 1 (0 o 2+): NO fija, NO llama /me/context (reloadContext/T015 lo hará tras selección).
      this.hydrated = true
    },
    async reloadContext(): Promise<void> {
      this.roles = [] // limpiar el contexto del operador anterior ANTES de la llamada:
      this.permissions = [] // si /me/context falla, no quedan permisos viejos (anti-fuga entre operadores)
      const context = await authApi.meContext()
      this.roles = context.roles
      this.permissions = context.permissions
    },
    can(permission: string): boolean {
      return this.permissions.includes(permission)
    },
    canAny(permissions: string[]): boolean {
      return permissions.some((p) => this.permissions.includes(p))
    },
    clear(): void {
      this.user = null
      this.operators = []
      this.roles = []
      this.permissions = []
      this.hydrated = false
    },
  },
})
