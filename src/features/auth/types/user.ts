/**
 * Shape del usuario autenticado. Matchea el contrato de
 * POST /api/v1/login → { data: { uuid, name, email, status, operators_count } }.
 * Ver data-model.md tabla `users` del back para los campos canonicos.
 */
export interface User {
  uuid: string
  name: string
  email: string
  status: 'active' | 'pending_activation' | 'suspended'
  operators_count: number
}
