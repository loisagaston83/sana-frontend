# ADR-0014: Ruteo por permiso, aterrizaje por rol

- **Estado:** Propuesta
- **Fecha:** 2026-06-02
- **Decisores:** Dev Senior

## Contexto

La regla permanente de autorización del proyecto exige que el acceso se evalúe
**siempre por permiso** (`can('x.y')`), **nunca por nombre de rol** (ver ADR-0002 y la
constitución). Al mismo tiempo, el producto define una pantalla de aterrizaje distinta
según el tipo de usuario: el Recolector entra a su hoja de ruta, el Operador a recepción
de planta, el Administrativo al back-office.

Esa convivencia genera una tensión aparente: "vistas por rol" suena a condicionar
navegación por rol, lo que chocaría con la regla. Hay que separar dos conceptos:

1. **Autorización** — qué rutas puede pisar el usuario y qué elementos ve dentro.
2. **Aterrizaje (landing)** — a qué pantalla se lo dirige al iniciar sesión.

La landing por rol depende del catálogo de 5 roles (Administrativo, Recolector, Operador,
Gerencia, Generador) registrado en el supuesto **S9**; si ese catálogo cambia, la tabla
de aterrizaje de este ADR se ajusta.

Estado de los roles (matriz T02-A, `RoleSeeder` en sana-back): los 5 roles de negocio
cubren los 30 permisos del catálogo **sin solapamiento** (cada bloque tiene un único
dueño, cobertura 30/30 sin huérfanos). Hoy ningún usuario de negocio cae en dos áreas.

Nota de Spatie teams mode: tanto los roles como los permisos efectivos de un usuario
dependen del operador activo (el scope lo da el `team_id` de la asignación). Por eso el
rol relevante para la landing se conoce recién **después** de resolver el operador.

## Opciones consideradas

### Opción 1 — Todo por rol
Proteger rutas y visibilidad comparando contra el nombre del rol
(`if (role === 'recolector')`). Rechazada: viola la regla permanente y ADR-0002. El rol
no debe aparecer en ninguna decisión de autorización.

### Opción 2 — Todo derivado de permisos, incluida la landing
Resolver también el aterrizaje por permisos: mandar al usuario a la primera ruta que sus
permisos habilitan. Más "puro", pero acopla el orden de aterrizaje al orden de la lista
de permisos y produce destino ambiguo el día que exista multi-rol o multi-área. La
landing es preferencia de producto, no consecuencia de la autorización.

### Opción 3 — Autorización por permiso, landing por mapeo explícito rol→ruta (elegida)
Separa los dos conceptos: la autorización es 100% por permiso; el aterrizaje se decide
con un mapeo explícito y declarado. Elegir punto de entrada es navegación, no concesión
de permiso.

## Decisión

### Autorización por permiso
Toda ruta protegida declara su requisito en `meta`:
- `meta.permission: 'x.y'` — requiere ese permiso.
- `meta.anyPermission: ['x.y', 'x.z']` — requiere al menos uno (para `/planta` y
  `/portal`, que se habilitan por cualquiera de dos permisos).
- Solo `meta.requiresAuth` sin lo anterior — basta estar autenticado.

El navigation guard autoriza leyendo los permisos del usuario. Una ruta sin permiso
suficiente devuelve **403** (no redirige a login: el usuario ya está autenticado).
La visibilidad de ítems de menú y acciones se decide por `can('x.y')`. El nombre del rol
nunca entra en una condición de autorización ni de visibilidad.

### Aterrizaje por mapeo explícito rol→ruta-home
Tras el login y la resolución del operador activo, el destino se resuelve con un mapa
declarado. Es la única excepción consciente y acotada en la que el rol participa, y solo
para elegir punto de entrada — nunca para conceder o negar acceso.

### Multi-rol
Si un usuario tuviera más de un rol, la landing toma el primer match según el orden
declarado en el mapa. Hoy no aplica (los roles no se solapan); el orden definitivo se
cierra cuando exista multi-rol real.

### Aplicación al estado actual (SANA-1)

| Ruta | `meta` de autorización | Landing del rol | Contenido en SANA-1 |
|------|------------------------|-----------------|---------------------|
| `/` | `permission: 'user.view'` | Administrativo | CRUDs reales |
| `/recolector` | `permission: 'route.view_own'` | Recolector | shell (contenido SANA-3/4) |
| `/planta` | `anyPermission: ['reception.create','reception.reconcile']` | Operador | shell (contenido SANA-5) |
| `/gerencia` | `permission: 'dashboard.view'` | Gerencia | shell (contenido SANA-7/8) |
| `/portal` | `anyPermission: ['troquel.view','report.view']` | Generador | shell (contenido SANA-9) |

### Fuente de la autorización: el contrato de identidad del back
El guard y la landing se alimentan de dos endpoints del back (decisión de adelantar un
`/me` read-only en lugar de diferirlo a T05):

- `GET /me` (auth) → `{ data: { id, name, email, operators[] } }`. Identidad y operadores;
  no depende del operador activo. Se consume antes de elegir operador.
- `GET /me/context` (auth + operador activo) → `{ roles[], permissions[] }`. Roles y
  permisos scopeados al operador. Provee el rol para la landing y los permisos para el guard.

Orden del front: login → `/me` → elegir operador (si hay más de uno) → fijar
`X-Operator-Id` → `/me/context` → resolver landing y construir guards.

## Consecuencias

### Positivas
- La regla permanente queda intacta: cero autorización por rol.
- El ruteo es testeable de forma aislada en SANA-1 (p. ej. `/planta` → 403 sin
  `reception.*`), aunque el contenido sea placeholder.
- Las 5 áreas quedan andamiadas; cada feature posterior llena su shell sin tocar el guard.

### Negativas
- El front depende del contrato de identidad del back. `GET /me` ya está implementado;
  `GET /me/context` queda pendiente y bloquea la construcción efectiva del guard y la
  landing hasta que exista.

### Neutrales
- El mapa rol→ruta-home es configuración explícita que hay que mantener al alta de un
  área o rol nuevo.

### Deuda detectada (no resuelta por este ADR)
- Orden de resolución de la landing ante multi-rol (no aplica hoy; cerrar cuando exista).
- La forma concreta del store de identidad/permisos en el front (cómo se cachea `/me`
  y `/me/context`, cuándo se recarga al cambiar de operador) se define en su propia unidad.

## Referencias

- ADR-0002 — Auth: Sanctum cookie-based + Spatie laravel-permission (regla de autorización por permiso).
- ADR-0003 — Multi-tenant a nivel Operador (la landing ocurre tras resolver el operador activo).
- ADR-0006 — Offline-first para la vista del Recolector (PWA): la ruta `/recolector` es esa PWA.
- ADR-0022 (sana-back) — API Resources como convención de salida (forma de `/me`).
- Supuesto S9 — catálogo de 5 roles del que depende la tabla de landing.
- Matriz T02-A — `database/seeders/RoleSeeder.php` (sana-back).
- Constitución del proyecto — autorización siempre por permiso, nunca por nombre de rol.
