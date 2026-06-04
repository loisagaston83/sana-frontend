/**
 * Shape del operador. Lo usa operatorStore (`available: Operator[]`, getter
 * `active`) y la identidad de `/me` (MeUser.operators, ver types/me.ts).
 * SANA-1 suma `name` segun el contrato real de `/me`. `uuid` se incorpora cuando
 * el back lo expone en OperatorResource (1820a54): es el identificador que viaja en
 * `X-Operator-Id`; `id` numerico queda para keys/display.
 * (Otros campos del back —business_name, logo_url— se sumaran cuando se usen.)
 */
export interface Operator {
  id: number
  uuid: string
  name: string
}
