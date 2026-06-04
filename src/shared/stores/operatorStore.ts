import { defineStore } from 'pinia'
import type { Operator } from '@/features/auth/types/operator'

/**
 * Store del operador activo en sesion (multi-tenant — Articulo VI).
 *
 * - `available`: operadores a los que pertenece el user activo.
 *   Se hidrata desde `res.data.operators` del endpoint `/api/auth/me`
 *   (ver skill `auth-sanctum-spa` § loadProfile). En E.2 queda como
 *   slot vacio; SANA-1 lo llena.
 * - `activeId`: uuid del operador activo (el back lo expone en OperatorResource,
 *   1820a54). El interceptor de Axios lo inyecta como header `X-Operator-Id`.
 * - Solo `activeId` se persiste (`pick: ['activeId']`). `available`
 *   se rehidrata al login para evitar datos stale si admin cambia
 *   los operadores del user.
 */
export const useOperatorStore = defineStore('operator', {
  state: () => ({
    available: [] as Operator[],
    activeId: null as string | null,
  }),
  getters: {
    active: (state): Operator | undefined => state.available.find((o) => o.uuid === state.activeId),
    hasMultiple: (state): boolean => state.available.length > 1,
  },
  actions: {
    setAvailable(ops: Operator[]): void {
      this.available = ops
    },
    setActive(uuid: string | null): void {
      this.activeId = uuid
    },
    async switchTo(uuid: string): Promise<void> {
      this.activeId = uuid
      // TODO SANA-1: si el back ofrece persistir la preferencia,
      // llamar api.patch('/api/auth/active-operator', { uuid }).
    },
  },
  persist: {
    pick: ['activeId'],
  },
})
