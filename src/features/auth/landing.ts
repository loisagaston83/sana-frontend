/**
 * resolveLanding (T023): unico lector de roles del front (exento del perimetro Art. VIII).
 * STUB creado por el RED de T022 para que el spec compile. Devuelve '' -> RED por asercion.
 * Contrato que el GREEN debe cumplir (orden de tabla, primer match):
 *   super-admin -> / | Administrativo -> / | Recolector -> /recolector |
 *   Operador -> /planta | Gerencia -> /gerencia | Generador -> /portal |
 *   ningun match (vacio o desconocido) -> /403
 */
export function resolveLanding(_roles: string[]): string {
  return ''
}
