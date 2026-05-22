import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Store del operador activo en sesion.
 *
 * STUB E.1: operatorId hardcoded a 1 para desbloquear el
 * interceptor del cliente HTTP. La implementacion completa
 * (hidratacion desde sesion, persistedstate, setOperator,
 * clear) entra en E.2.
 */
export const useOperatorStore = defineStore('operator', () => {
  const operatorId = ref<number | null>(1)

  return { operatorId }
})
