# ADR-0015: Alcance del super-admin en el front (SANA-1)

- **Estado:** Propuesta
- **Fecha:** 2026-06-04
- **Decisores:** Dev Senior

## Contexto

El super-admin esta definido del lado back por decisiones ya Aceptadas:
ADR-0020 (autoridad global via `Gate::before`; el rol `super-admin` con
`team_id=null` es marcador de identidad, no rol Spatie con permisos enumerados)
y ADR-0019 (acceso sin membresia `operator_user` por diseno; el acceso tenant de
soporte sera un mecanismo dedicado, reservado y NO construido en SANA-1, D4).

Consecuencia directa en el front, verificada read-only contra ambos repos
(V33 §7 + recon V34):

- `User::operators()` filtra por pivot `status=active`; el super-admin no tiene
  fila en `operator_user` -> devuelve `[]`.
- `useAuthStore.hydrate()` solo fija operador activo y llama `/me/context`
  (unica fuente de roles/permisos) cuando `operators.length === 1`. Con
  `operators=[]` (length 0), nunca hidrata -> `roles`/`permissions` quedan `[]`.
- `resolveLanding([])` -> sin match -> `/403`.
- El middleware back `resolve.operator` (que responderia 403) ni se alcanza: el
  front no llega a llamar `/me/context` para un usuario con `operators=[]`.

Es decir: con el diseno back vigente, el super-admin NO tiene home tenant en el
SPA. Su login termina en `/403`. Esto es el reflejo esperado de ADR-0019/0020,
no un defecto a corregir reabriendo esas decisiones.

Impacto demo: nulo. Ningun perfil demo es super-admin; los 6 perfiles tienen
membresia activa y landing valido.

## Opciones consideradas

### Opción 1 — Sembrar membresía del super-admin en cada operador
Rechazada. Reabre ADR-0019 (alternativa ya descartada alli: fragil, mala
auditabilidad, aparece en listados de miembros de cada operador).

### Opción 2 — Bypass de tenancy / UI de plataforma para super-admin en SANA-1
Rechazada para SANA-1. El bypass en `resolve.operator` ya esta descartado en
ADR-0019 (rama de seguridad en el hot-path). Construir UI de plataforma en el SPA
es alcance no contemplado en SANA-1 y choca con D4 de 0019 (acceso de soporte
reservado a futuro).

### Opción 3 — Front respeta el diseño back: super-admin fuera de alcance SANA-1 (elegida)
El SPA no ofrece UI de negocio ni de plataforma al super-admin en SANA-1. Su
login termina en `/403` con salida limpia por logout. El super-admin opera por
back/herramientas; el acceso tenant de soporte queda para el mecanismo reservado
de ADR-0019 (futuro).

## Decisión

El comportamiento del super-admin en el front es **fuera de alcance de SANA-1**,
en linea con ADR-0019/0020. No se siembra membresia, no se construye UI de
plataforma, no se introduce bypass en el front. El unico ajuste de UX necesario
—evitar que el super-admin (o cualquier autenticado sin permisos hidratados)
quede atrapado en un loop en `/403`— se resolvio como fix puntual (ver
Consecuencias).

No se escala a Pablo: la postura de producto (super-admin = actor tecnico de
plataforma, no usuario de negocio) ya esta tomada en ADR-0019/0020.

## Consecuencias

### Positivas
- El front no reabre ni contradice ADR-0019/0020; el perimetro multi-tenant
  (ADR-0001) queda intacto (sin membresias sinteticas, sin bypass en el SPA).
- Salida de UX limpia para el super-admin y para cualquier autenticado sin
  permisos hidratados.

### Negativas
- El super-admin no puede usar el SPA en SANA-1; depende de back/herramientas.
  Aceptado: es actor tecnico, no de negocio.

### Neutrales
- Si a futuro se requiere UI de plataforma para el super-admin, sera alcance
  nuevo (post-SANA-1), atado al mecanismo de soporte reservado en ADR-0019 D4.

### Deuda detectada (no resuelta por este ADR)
- El loop de `/403` afectaba a CUALQUIER autenticado sin permisos hidratados
  (super-admin con 0 operadores, o multi-operador pre-T027), no solo al
  super-admin. Fix de UX aplicado: el boton de `/403` ("Cerrar sesion") cierra
  sesion y redirige a `/login` en vez de rebotar a `/`. Commit `dd0c986`
  (repo sana-front), con spec `Forbidden403.spec.ts`.
- El gate `length === 1` de `hydrate()` sigue dejando sin home a los usuarios
  multi-operador hasta T027 (switch de operador). Fuera de alcance de este ADR.

## Referencias

- ADR-0001 — Aislamiento multi-tenant por `operator_id`.
- ADR-0019 (sana-back) — Soporte super-admin sin membresia (Aceptada).
- ADR-0020 (sana-back) — Super-admin via `Gate::before` (Aceptada).
- T027 — Switch de operador (resuelve el caso multi-operador, pendiente).
- Fix UX loop `/403`: commit `dd0c986` (sana-front).
- Verificacion read-only del sintoma: V33 §7 + recon de sesion V34.
