import { defineStore } from 'pinia'
import * as authApi from '../service/authApi'
import type { User } from '../types/user'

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
  }),
  getters: {
    isAuthenticated: (state): boolean => state.user !== null,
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
    async fetchMe(): Promise<void> {
      throw new Error('useAuthStore.fetchMe: not implemented — wire in SANA-1')
    },
    clear(): void {
      this.user = null
    },
  },
})
