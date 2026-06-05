/**
 * UUID v4 generado en el CLIENTE (ADR-0007): es la clave de idempotencia del sync. Usa
 * crypto.randomUUID cuando está disponible (contexto seguro: HTTPS o localhost, ADR-0025)
 * y cae a un fallback con crypto.getRandomValues —disponible también en HTTP— para que
 * el dev sobre http://sanafront.sana.local siga funcionando hasta tener TLS.
 */
export function clientUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6]! & 0x0f) | 0x40 // versión 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80 // variante RFC 4122
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))

  return (
    hex.slice(0, 4).join('') +
    '-' +
    hex.slice(4, 6).join('') +
    '-' +
    hex.slice(6, 8).join('') +
    '-' +
    hex.slice(8, 10).join('') +
    '-' +
    hex.slice(10, 16).join('')
  )
}
