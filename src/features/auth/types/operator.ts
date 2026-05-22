/**
 * Shape minimo para E.2 (bootstrap). El operatorStore lo usa para
 * tipar `available: Operator[]` y el getter `active`. Se expande en
 * SANA-1 con los campos del response de `/api/auth/me` (business_name,
 * logo_url, etc — ver data-model.md tabla `operators` del back).
 */
export interface Operator {
  id: number
}
