# Plan de Implementación — SANA-1 — fundación de front autenticado (U2–U7)  (Implementation Plan)

**Rama (Branch)**: `001-auth-multi-tenant` | **Fecha (Date)**: 2026-06-03 | **Spec**: .specify/specs/001-auth-multi-tenant/spec.md

**Input**: Especificación de la feature desde `.specify/specs/001-auth-multi-tenant/spec.md`

> **Nota.** Esta plantilla la completa el comando `/speckit-plan`. Los encabezados llevan el
> nombre en español con el ancla en inglés entre paréntesis: el cuerpo y la lectura son en
> español (convención SANA, D-METODO-SPECKIT), y el string en inglés se conserva para que el
> flujo del comando referencie cada sección sin ambigüedad. Idioma de contenido: español
> rioplatense. NO borrar las anclas en inglés de los encabezados.

## Resumen (Summary)

U2–U7 son la **fundación del front autenticado**: lo transversal que toda vista posterior da por resuelto. La aproximación: un **store de identidad/permisos** (Pinia, en memoria) hidratado desde `GET /me` + `GET /me/context`; un **navigation guard** que autoriza por `can('x.y')` (403 sin permiso / redirect si no autenticado); un **resolver de landing** rol→ruta-home (ADR-0014) que es el **único** punto que lee el rol; un **shell** con operador activo, switch y navegación filtrada por permiso; y las **5 rutas core** con placeholders, cada una gateada por su permiso. No implementa CRUDs ni contenido de las vistas. La spec 001 fija el QUÉ; este plan solo define el CÓMO.

## Contexto Técnico (Technical Context)

> Stack fijo por Constitución (Artículo I), confirmado contra lo que U2–U7 realmente usa. Sin incógnitas técnicas — ver nota NEEDS CLARIFICATION al pie de la sección.

**Lenguaje/Versión (Language/Version)**: TypeScript 5.x sobre Vue 3 (Composition API)
**Dependencias primarias (Primary Dependencies)**: Vue Router, Pinia, Axios (`withCredentials`), Tailwind 4
**Build/Tooling**: Vite
**Almacenamiento (Storage)**: N/A en el cliente — sesión en cookie HttpOnly (Sanctum); sin tokens/permisos en `localStorage`/`sessionStorage` (Art. III, VIII)
**Testing (Testing)**: Vitest + Vue Test Utils; selectores `data-test` (Art. VII)
**Plataforma objetivo (Target Platform)**: SPA web (navegadores modernos)
**Tipo de proyecto (Project Type)**: aplicación web — frontend (consumidor de la API del back)
**Objetivos de rendimiento (Performance Goals)**: N/A — la spec no fija metas de rendimiento; SPA estándar
**Restricciones (Constraints)**: multi-tenant por `X-Operator-Id` en cada request (Art. VI); autorización por permiso `can('x.y')`, nunca por rol (Art. IV); offline-first SOLO en la vista del Recolector (Art. V); identidad/permisos se hidratan desde `GET /me` + `GET /me/context` (contrato cerrado, spec §8) — `/me/context` ya disponible en el back
**Escala/Alcance (Scale/Scope)**: 5 rutas/áreas core (`/`, `/recolector`, `/planta`, `/gerencia`, `/portal`) + shell autenticado (indicador de operador, switch, nav filtrada por `can()`) + store de identidad/permisos + `operatorStore` + navigation guard. **Fuera de scope:** los 11 CRUDs P1 del Administrativo (serie posterior, cuelgan de U7)

**NEEDS CLARIFICATION**: ninguno a nivel de Contexto Técnico. El stack es fijo (Art. I) y los endpoints que U2–U7 consumen —`/me`, `/me/context`, `login`, `logout`— existen y están verdes. Los puntos abiertos son de **producto**, ya registrados en spec §9 (Gerencia → SANA-N a confirmar; landing super-admin → pendiente Pablo); no son incógnitas técnicas y no bloquean este gate.

## Chequeo de Constitución (Constitution Check)

*GATE: debe pasar antes de la investigación de Phase 0. Re-chequear después del diseño de Phase 1.*

**Resultado del gate: PASA** (sin violaciones que justificar; ver matiz en Art. VIII).

Esta feature (U2–U7) es la fundación de autenticación/ruteo del front. Evaluación por artículo:

- **Art. III — Auth Sanctum cookie-based (sin tokens en storage).** RESPETA. La sesión vive en cookie HttpOnly; identidad y permisos se hidratan desde `GET /me` y `GET /me/context` a un store Pinia **en memoria**. Nunca se guardan tokens ni la lista de permisos en `localStorage`/`sessionStorage` (spec FRONT-005). *Matiz a sostener en Phase 1:* si `operatorStore` persiste algo, persiste solo el **id del operador activo** (preferencia de UI), nunca permisos ni credenciales.
- **Art. IV — Permisos vía composable, nunca en template.** RESPETA. La autorización de UI se expone por `use<Área>Permissions` (computed sobre `can('x.y')`); el template consume el computed, no evalúa permisos (spec FRONT-002). El plan no introduce evaluación de permisos en template.
- **Art. V — Offline solo Recolector.** RESPETA. Esta fundación **no introduce offline** en ninguna parte; `/recolector` es placeholder/shell (la PWA offline es SANA-4). Sin Service Worker ni IndexedDB en scope.
- **Art. VI — Operador activo / `X-Operator-Id`.** RESPETA. `operatorStore` + interceptor de Axios inyectan `X-Operator-Id` en cada request (spec U6/FRONT-008). Contrato real del back ante header ausente: **400** (`operator_header_missing`), asentado en spec §8.
- **Art. VII — Tests.** RESPETA (compromiso del plan). Tests mínimos: ruteo aislado (403 por ruta sin permiso), landing por rol, switch de operador (recarga de permisos + limpieza de caché), guard autenticado vs no-autenticado, composables de permisos. Selectores `data-test`.
- **Art. VIII — No `hasRole(...)` para UI; permisos siempre.** RESPETA con **excepción consciente declarada**: la autorización y la visibilidad son 100% por permiso (`can()`); el **nombre de rol se lee únicamente para elegir la landing** (punto de entrada tras login), que es **navegación, no autorización** (ADR-0014; spec U5/FRONT-011/012). No hay `hasRole` en ninguna decisión de acceso ni de visibilidad. *(Borderline señalado al decisor; no se escala a Complexity Tracking por no ser violación: es la excepción sancionada por ADR-0014.)*

**Verificación de prohibiciones (lo que el plan NO introduce):**
- Autorización de permisos por rol → **no** (todo por `can('x.y')`).
- Permisos evaluados en template → **no** (vía composable).
- Tokens/permisos en `localStorage`/`sessionStorage` → **no** (cookie HttpOnly + store en memoria; solo se podría persistir el id de operador activo).
- Offline fuera del Recolector → **no** (esta feature no introduce offline).

**Re-check post-diseño (Phase 1):** el diseño del CÓMO **mantiene el gate VERDE**. El blindaje del Art. VIII se refuerza de nota a **perímetro físico** (`features/auth/landing.ts` único lector del rol; ver §CÓMO y Project Structure). Sin nuevas violaciones; Complexity Tracking sigue vacío.

## Estructura del Proyecto (Project Structure)

### Documentación (this feature)

```text
.specify/specs/[###-feature]/
├── spec.md              # El QUÉ (ya existe, no se regenera)
├── plan.md              # Este archivo (salida de /speckit-plan)
├── research.md          # Salida de Phase 0 (/speckit-plan), si hay incógnitas que resolver
├── quickstart.md        # Salida de Phase 1 (/speckit-plan): cómo verificar la feature
└── tasks.md             # Salida de /speckit-tasks (NO lo crea /speckit-plan)
```

> **NO se generan `data-model.md` ni `contracts/` en el front** (D-METODO-SPECKIT §5): el front
> es **consumidor** de la API, no dueño del modelo de dominio ni de los contratos — esos viven en
> `sana-back`. La "forma" de los stores del front (estado, no modelo de datos) se documenta
> **dentro** de `plan.md`, no como artefacto aparte.

### Código Fuente (repository root)

```text
src/
├── features/
│   ├── auth/
│   │   ├── landing.ts                     # ★ ÚNICO módulo que lee roles[] → ruta-home (ADR-0014)
│   │   ├── stores/useAuthStore.ts         # identidad + permisos EN MEMORIA (feature-scoped, Options API): login/logout/hydrate, can()/canAny()
│   │   └── service/authApi.ts             # me, meContext, login, logout, csrf, forgot, reset, activate, resend
│   ├── admin/
│   │   ├── views/AdminHome.vue            # placeholder de '/' (CRUDs P1 en serie posterior)
│   │   └── hooks/useUserPermissions.ts    # composable de permisos (Art. IV) — ej. user.view
│   ├── recolector/views/RecolectorHome.vue   # placeholder (contenido SANA-3/4)
│   ├── planta/views/PlantaHome.vue           # placeholder (contenido SANA-5)
│   ├── gerencia/views/GerenciaHome.vue       # placeholder (Gerencia — SANA-N a confirmar)
│   └── portal/views/PortalHome.vue           # placeholder (portal Generador — SANA-7)
├── shared/
│   ├── stores/operatorStore.ts            # operador activo (persiste SOLO el id; ya existe — ADR-0013 cross-cutting)
│   ├── components/AppShell.vue            # shell: operador, switch (si >1), nav filtrada por can()
│   └── components/Forbidden403.vue        # vista 403
├── router/
│   ├── index.ts                           # rutas + meta (permission / anyPermission / requiresAuth)
│   └── guard.ts                           # beforeEach: auth + can(); NUNCA lee rol
└── api/client.ts                          # interceptores: X-Operator-Id + contrato §8 (400/401/403)

# Tests (*.spec.ts colocados por feature, Vitest)
features/**/__tests__/   # composables de permisos, landing, guard, stores; selectores data-test
```

**Decisión de estructura (Structure Decision)**: estructura **por features** (Art. II). Lo
cross-cutting vive según D3: identidad/permisos en `features/auth/stores/useAuthStore.ts` (feature-scoped, Options API); en `src/shared/stores/` queda SOLO el operador activo (`operatorStore`, ADR-0013).
El **perímetro del rol** (blindaje Art. VIII) se materializa físicamente: `features/auth/landing.ts`
es el **único** archivo que importa `useAuthStore().roles`; guard, composables, shell y vistas consumen
solo `can('x.y')`. **No** se crean `data-model.md` ni `contracts/` (D-METODO-SPECKIT): el front
consume la API del back, no es dueño del modelo.

## El Cómo (Design)

> Diseño del CÓMO. No reabre el QUÉ (spec 001 manda). Sin `data-model.md`/`contracts/` (front consumidor).

### A. Store de identidad/permisos — `features/auth/stores/useAuthStore.ts` (Pinia Options API, feature-scoped, EN MEMORIA)
- **Estado** (no persistido): `user: { id, name, email } | null`, `operators: Operator[]` (de `/me`), `roles: string[]`, `permissions: string[]` (de `/me/context`), `hydrated: boolean`.
- **Hidratación** (orden ADR-0014): login → `GET /me` (puebla `user` + `operators`) → fijar operador → `GET /me/context` (puebla `roles` + `permissions`). Recién entonces se resuelve landing/guard.
- **Autorización**: `can(p: string) → permissions.includes(p)` y `canAny(ps: string[])`. Es la **única** API de autorización que consume el resto de la app.
- **Recarga al cambiar operador**: acción `reloadContext()` → re-llama `/me/context` con el nuevo `X-Operator-Id`, **reemplaza** `roles`/`permissions` y **limpia cachés en memoria** del operador anterior (resuelve la deuda de spec §8).
- **Limpieza**: `clearContext()` vacía `roles`/`permissions` + cachés por operador; `$reset` total en logout. **Nunca** persiste permisos ni tokens (Art. III/VIII).

### B. `operatorStore` + interceptor Axios (`src/api/client.ts`)
- `operatorStore`: `activeOperatorId: string | null`. **Persiste SOLO el id** (preferencia de UI, no permiso/credencial; ADR-0013 cross-cutting). Si `operators.length === 1` → se fija automático al login (spec FRONT-009).
- **Interceptor request**: si hay `activeOperatorId`, inyecta header `X-Operator-Id` (Art. VI).
- **Interceptor response — contrato §8**:
  - **401** → sesión inválida → `clearContext` + redirect a login.
  - **403** (`operator_access_denied`) → operador inexistente o sin membresía activa (indistinguibles) → manejo de pérdida de acceso (spec H-USER-04): forzar re-selección/logout.
  - **400** (`operator_header_missing`) → no debería ocurrir con el interceptor sano; se maneja defensivamente (log + no romper UI).

### C. Navigation guard — `router/guard.ts` (`beforeEach`)
- No autenticado + ruta `requiresAuth` → **redirect a `/login`**.
- Autenticado pero sin hidratar → hidrata (`/me` → operador → `/me/context`) antes de resolver.
- Evalúa `meta.permission` → `useAuthStore().can(p)`; `meta.anyPermission` → `useAuthStore().canAny(list)`. Falla con sesión válida → **vista 403** (`Forbidden403.vue`), **no** redirect.
- **Decide SOLO por `can()`. NUNCA lee el rol.**

### D. Resolver de landing — `features/auth/landing.ts` (★ ÚNICO lector del rol)
- `resolveLanding(roles: string[]): RouteLocationRaw` con el mapa **rol→ruta-home** (ADR-0014): `Administrativo→/`, `Recolector→/recolector`, `Operador→/planta`, `Gerencia→/gerencia`, `Generador→/portal`. **`super-admin → /`** (default decidido, spec §9).
- Se invoca **una sola vez** post-login (tras `/me/context`) para el redirect inicial, y al cambiar de operador si el rol difiere. Multi-rol: primer match del orden declarado (hoy no aplica).
- **Perímetro físico (blindaje Art. VIII)**: este es el único archivo que importa/lee `useAuthStore().roles`. Se refuerza con un test de perímetro (ver G) que falla si `roles` se referencia fuera de acá.

### E. Shell autenticado — `shared/components/AppShell.vue`
- Muestra el **operador activo** (nombre resuelto desde `operators` por id).
- **Switch de operador**: visible solo si `operators.length > 1`. Al cambiar → `operatorStore.setActive(id)` → `useAuthStore().reloadContext()` → si el rol cambió, `resolveLanding` → redirect.
- **Navegación**: lista de destinos, cada uno con su permiso; se **filtra por `can()`** (un destino no permitido no se muestra). Nunca por rol.
- **Logout**: invalida sesión en el server + `useAuthStore().$reset` → redirect a login.

### F. Las 5 rutas core (placeholders + `meta`)
| Ruta | `meta` | Vista placeholder |
|---|---|---|
| `/` | `permission: 'user.view'` | `admin/views/AdminHome.vue` |
| `/recolector` | `permission: 'route.view_own'` | `recolector/views/RecolectorHome.vue` |
| `/planta` | `anyPermission: ['reception.create','reception.reconcile']` | `planta/views/PlantaHome.vue` |
| `/gerencia` | `permission: 'dashboard.view'` | `gerencia/views/GerenciaHome.vue` |
| `/portal` | `anyPermission: ['troquel.view','report.view']` | `portal/views/PortalHome.vue` |

Cada vista es un punto de extensión: la feature posterior reemplaza el placeholder sin tocar guard ni landing.

### G. Plan de tests (Vitest + Vue Test Utils; selectores `data-test`)
- **Guard**: por cada una de las 5 rutas, 403 con sesión válida sin permiso; redirect a login sin sesión.
- **Landing**: cada rol → su ruta-home; `super-admin → /`.
- **Switch de operador**: `reloadContext` recarga permisos, limpia caché del anterior, redirige si el rol difiere.
- **Composables** `use<Área>Permissions`: `computed` correctos sobre `can()`.
- **useAuthStore**: hidratación `/me` + `/me/context`; `can`/`canAny`; `clearContext`/`$reset`.
- **Interceptor**: inyección de `X-Operator-Id`; manejo de 400/401/403.
- **Test de perímetro (Art. VIII)**: aserción de que `useAuthStore().roles` solo se referencia en `features/auth/landing.ts` (estático: grep/lint sobre `src/`).

## Seguimiento de Complejidad (Complexity Tracking)

> **Completar SOLO si el Chequeo de Constitución tiene violaciones que haya que justificar.**

| Violación | Por qué es necesaria | Alternativa más simple, y por qué se descartó |
|-----------|----------------------|------------------------------------------------|
| [ej. acceso directo en vez de composable] | [necesidad concreta] | [por qué la vía constitucional no alcanza] |
