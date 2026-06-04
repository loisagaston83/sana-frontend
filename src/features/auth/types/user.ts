/**
 * Estado del usuario en el back (enum `users.status`). Tipo nombrado para reuso
 * (p. ej. UserListItem de gestion de usuarios), antes inline en User.status.
 */
export type UserStatus = 'active' | 'pending_activation' | 'suspended'

/**
 * Shape del usuario autenticado. Matchea el contrato de
 * POST /api/v1/login → { data: { uuid, name, email, status, operators_count } }.
 * Ver data-model.md tabla `users` del back para los campos canonicos.
 */
export interface User {
  uuid: string
  name: string
  email: string
  status: UserStatus
  operators_count: number
}
