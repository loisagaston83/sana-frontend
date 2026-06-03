/**
 * Shape del operador. Lo usa operatorStore (`available: Operator[]`, getter
 * `active`) y la identidad de `/me` (MeUser.operators, ver types/me.ts).
 * SANA-1 suma `name` segun el contrato real de `/me` ({ id, name }).
 * (Otros campos del back —business_name, logo_url— se sumaran cuando se usen.)
 */
export interface Operator {
  id: number
  name: string
}
