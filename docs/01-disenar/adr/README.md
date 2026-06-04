# Architecture Decision Records

## Índice

| ID       | Título                                                     | Estado   |
| -------- | ---------------------------------------------------------- | -------- |
| ADR-0001 | Stack: Laravel 12 + Vue 3 + MySQL                          | Aceptada |
| ADR-0002 | Auth: Sanctum cookie-based + Spatie laravel-permission     | Aceptada |
| ADR-0003 | Multi-tenant a nivel Operador                              | Aceptada |
| ADR-0004 | Modelo de datos core — Pickup como agregado central        | Aceptada |
| ADR-0005 | Relación de SANA con SIMEL (compite, no integra)           | Aceptada |
| ADR-0006 | Offline-first para la vista del Recolector (PWA)           | Aceptada |
| ADR-0007 | UUIDs generados en cliente para entidades offline          | Aceptada |
| ADR-0008 | Modelo de desarrollo — dev + Claude Code sobre andamio DDE | Aceptada |
| ADR-0009 | Capa de agentes IA — diseño anticipado para V2             | Aceptada |
| ADR-0010 | Versión mínima de Node.js (22.12.0)                        | Aceptada |
| ADR-0011 | Validación de variables de entorno con Valibot             | Aceptada |
| ADR-0012 | Stack de linting — ESLint 9 flat + Prettier                | Aceptada |
| ADR-0013 | Ubicación de stores Pinia — shared vs feature-scoped       | Aceptada |
| ADR-0014 | Ruteo por permiso, aterrizaje por rol                      | Propuesta |
| ADR-0015 | Alcance del super-admin en el front (SANA-1)               | Propuesta |

## Reglas

- Una decisión por ADR.
- No borrar ADRs viejos. Si una decisión cambia: nuevo ADR + viejo a `Superseded por ADR-XXXX`.
- Numeración secuencial sin saltos.
- Referenciar supuestos críticos (S1, S2...) cuando la decisión depende de ellos.
- Un ADR en estado `Propuesta` no está activo. Pasas a `Aceptada` al mergear el PR que lo crea.
