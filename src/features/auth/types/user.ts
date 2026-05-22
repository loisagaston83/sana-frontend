/**
 * Shape minimo para E.2 (bootstrap). Se expande en SANA-1 cuando el
 * back exponga `/api/auth/me` con el contrato completo. Ver
 * data-model.md tabla `users` del back para los campos canonicos.
 */
export interface User {
  id: number
  name: string
  email: string
}
