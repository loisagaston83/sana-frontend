import type { UserStatus } from '@/features/auth/types/user'

/**
 * Item de la grilla de gestion de usuarios (U-1a). Matchea el contrato de
 * GET /api/v1/users -> { data: [ { uuid, name, email, status }, ... ] }
 * (UserManagementResource del back). Shape liviano, sin operators inline.
 */
export interface UserListItem {
  uuid: string
  name: string
  email: string
  status: UserStatus
}
