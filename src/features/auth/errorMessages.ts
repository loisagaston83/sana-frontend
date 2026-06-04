import axios from 'axios'

/**
 * Mapa code → mensaje en español. Los `message` del backend son inglés de
 * debug y NO se muestran: la UI mapea por `code`. REGLA-005: credenciales
 * inválidas se muestran genéricas (no distinguir email inexistente de pass mala).
 */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email o contraseña incorrectos.',
  account_locked: 'Tu cuenta está temporalmente bloqueada. Intentá más tarde.',
  account_not_activated: 'Tu cuenta no está activada. Revisá tu email de activación.',
  invalid_reset_token: 'El enlace de recuperación venció o ya fue usado. Pedí uno nuevo.',
  same_password: 'La nueva contraseña no puede ser igual a la actual.',
  invalid_activation_token:
    'El enlace de activación venció o ya fue usado. Iniciá sesión para pedir uno nuevo.',
}

const FALLBACK = 'Ocurrió un error. Intentá de nuevo.'

interface ApiErrorBody {
  code?: string
}

/**
 * Recibe un error (de axios o cualquier throw) y devuelve el mensaje en
 * español. Robusto: si no hay response/code, o el code es desconocido, o no
 * es un error de axios (ej. red caída), devuelve el fallback.
 */
export function getAuthErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiErrorBody | undefined
    const code = body?.code
    if (code) {
      const mapped = AUTH_ERROR_MESSAGES[code]
      if (mapped) return mapped
    }
  }
  return FALLBACK
}

/**
 * Extrae el `code` crudo del error (sin mapear a mensaje). Lo usa la UI cuando
 * necesita decidir comportamiento según el code, no solo mostrarlo — ej. el CTA
 * de reenvío de activación ante `account_not_activated`. Devuelve null si no es
 * error de axios o no trae code.
 */
export function getAuthErrorCode(error: unknown): string | null {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiErrorBody | undefined
    return body?.code ?? null
  }
  return null
}
