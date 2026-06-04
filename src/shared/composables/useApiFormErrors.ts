import { ref } from 'vue'
import type { AxiosError } from 'axios'

/**
 * Mapea el envelope de validacion 422 de Laravel ({ message, errors: { campo:
 * [msgs] } }) a un Record<campo, primerMensaje> para mostrar bajo cada input.
 *
 * setFromError devuelve true si era un 422 (errores mapeados) y false si no (para
 * que la vista distinga "error de validacion" de "error generico/red"). NO depende
 * del interceptor: 422 pasa de largo (el interceptor solo intercepta 401 y los
 * codigos operator_*).
 */
export function useApiFormErrors() {
  const errors = ref<Record<string, string>>({})

  function setFromError(err: unknown): boolean {
    const axiosErr = err as AxiosError<{ errors?: Record<string, string[]> }>
    const data = axiosErr?.response?.data

    if (axiosErr?.response?.status === 422 && data?.errors) {
      const mapped: Record<string, string> = {}
      for (const [field, messages] of Object.entries(data.errors)) {
        mapped[field] = Array.isArray(messages) ? (messages[0] ?? '') : String(messages)
      }
      errors.value = mapped
      return true
    }

    return false
  }

  function clear(): void {
    errors.value = {}
  }

  return { errors, setFromError, clear }
}
