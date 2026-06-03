import { createPinia, setActivePinia, type Pinia } from 'pinia'
import type { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios'
import type { VueWrapper } from '@vue/test-utils'

/**
 * Helpers de test compartidos (SANA-1, T003).
 *
 * Import EXPLICITO en cada spec (Vitest sin setup global, segun el disco).
 * Generalizan el patron ya usado en useAuthStore.spec.ts:
 * - Pinia via createPinia + setActivePinia (no hay @pinia/testing en el repo).
 * - Mock del cliente HTTP via vi.fn() devolviendo respuestas/errores Axios.
 *
 * NO refactorizar los specs existentes a estos helpers en T003: se adoptan
 * cuando se escriban los tests nuevos que los consumen (T004/T005/T011/T025).
 */

/**
 * Pinia fresca y activa para un test (generaliza el `setActivePinia(createPinia())`
 * del beforeEach de useAuthStore.spec.ts).
 */
export function createTestPinia(): Pinia {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

/**
 * Respuesta Axios mockeada — para `vi.mocked(apiClient.get|post).mockResolvedValue(...)`
 * en los tests de service (Art. VII: mockear el cliente HTTP).
 */
export function axiosResponse<T>(data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: '',
    headers: {},
    config: { headers: {} } as InternalAxiosRequestConfig,
  } as AxiosResponse<T>
}

/**
 * Error Axios mockeado con `response.status` — para `mockRejectedValue(...)` y
 * para ejercitar el manejo 4xx del interceptor (contrato §8: 400/401/403).
 */
export function axiosError(status: number, data?: unknown): AxiosError {
  return {
    isAxiosError: true,
    name: 'AxiosError',
    message: `Request failed with status code ${status}`,
    config: { headers: {} } as InternalAxiosRequestConfig,
    response: {
      status,
      data,
      statusText: '',
      headers: {},
      config: { headers: {} } as InternalAxiosRequestConfig,
    },
    toJSON: () => ({}),
  } as AxiosError
}

/**
 * Selector por `data-test` para tests de componente (Art. VII; nunca clases Tailwind).
 */
export function byTestId(wrapper: VueWrapper, id: string) {
  return wrapper.find(`[data-test="${id}"]`)
}
