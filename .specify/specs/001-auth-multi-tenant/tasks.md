---
description: "Lista de tareas — SANA-1 (front) fundación de front autenticado (U2–U7)"
---

# Tareas — SANA-1 (front): Fundación de front autenticado (U2–U7)  (Tasks)

**Input**: Documentos de diseño desde `.specify/specs/001-auth-multi-tenant/`

**Prerrequisitos (Prerequisites)**: plan.md (requerido), spec.md (requerido para las historias de usuario), research.md, quickstart.md. **No hay** data-model.md ni contracts/ (el front es consumidor de la API; D-METODO-SPECKIT §5).

**Tests (Tests)**: las historias incluyen tareas de test. En SANA los tests son OBLIGATORIOS (constitución Art. IV/VII, TDD no-negociable): se escriben PRIMERO y deben FALLAR antes de implementar (RED → GREEN). NO son opcionales.

**Organización (Organization)**: las tareas se agrupan por historia de usuario (U2–U7) para permitir implementar y testear cada historia de forma independiente. Las etiquetas `[US2]`–`[US7]` mapean a las historias U2–U7 de spec.md.

> **Nota.** tasks.md generado por `/speckit-tasks` desde plan.md + spec.md y **reconciliado contra el disco real** (barrido SANA-1). Decisiones aplicadas: **D1** carpeta de API `service/` (singular) · **D2** archivo API `authApi.ts` (el `<feature>.api.ts` del Art. II queda como deuda diferida) · **D3** authStore se EXTIENDE in-place en `features/auth/stores/useAuthStore.ts` (Options API, feature-scoped; NO se reubica a `shared/`) · **D4** el contrato lo manda el back (ver tipos en T002). Cada tarea lleva su estado real: **[CREAR]** (no existe), **[EXTENDER]** (ya existe en disco, se amplía), **[DIFERIDO]** (bloqueada por deuda del back). Scope: U2–U7. **FUERA de scope:** los 11 CRUDs P1 del Administrativo (cuelgan de `/` — spec §7). Anclas EN, gates RED/GREEN, incremento único U2–U7 y reconciliación **400** (no 422) preservados. Selectores `data-test` (Art. VII).

## Formato (Format): `[ID] [P?] [Story] Description`

- **[P]**: puede correr en paralelo (archivos distintos, sin dependencias)
- **[Story]**: a qué historia de usuario pertenece la tarea (US2–US7)
- **[RED]**: test que se escribe PRIMERO y debe FALLAR antes de implementar
- **[CREAR] / [EXTENDER] / [DIFERIDO]**: estado contra el disco real
- Incluir rutas de archivo exactas (REALES del disco) en las descripciones

## Convenciones de Rutas (Path Conventions)

- App web — frontend (Art. II, estructura por features): código en `src/`.
- **Tests COLOCADOS** junto al código en `src/**/__tests__/` (convención real del repo: `src/config/__tests__/`, `src/features/auth/stores/__tests__/`). **No hay** `tests/` raíz.
- **Helpers de test compartidos**: `src/shared/test/helpers/` (consistente con la convención `src/shared/` para cross-cutting). Import explícito en cada spec (Vitest sin setup global).
- Vitest: sin setup global ni `globals` — imports explícitos (`import { describe, it, expect } from 'vitest'`).
- Rutas concretas tomadas del **disco real** (barrido SANA-1) + plan.md §Project Structure.

---

## Fase 1: Setup — Infraestructura Compartida (Phase 1: Setup — Shared Infrastructure)

**Propósito (Purpose)**: andamiaje de carpetas faltantes, tipos del contrato y arnés de tests. Sin lógica de negocio.

- [X] T001 [CREAR-parcial] Andamiar los features FALTANTES en `src/features/`: `admin/`, `recolector/`, `planta/`, `gerencia/`, `portal/` (cada uno con `views/` y `hooks/`) + barrels `index.ts` por feature. **YA EXISTEN** (no recrear): `features/auth/` (con `service/`, `stores/`, `types/`, `views/`), `src/shared/stores/`, `src/router/index.ts`. CREAR `src/shared/components/` (no existe). Según plan.md §Project Structure
- [X] T002 [P] [EXTENDER] Sumar los tipos de identidad post-login con la forma REAL del back (D4) en `src/features/auth/types/`, SIN tocar el `User` de login. El `User` de login (`{uuid,name,email,status,operators_count}`) queda **INTACTO** (lo consumen los flujos F2a/F3 de login/activación ya cerrados; NO reemplazar). Definir tipos NUEVOS que COEXISTEN (no se fusionan con el `User` de login): `/me` → CON envelope: `MeResponse { data: { id:int, name, email, operators: [{ id:int, name }] } }`; `/me/context` → PLANO: `MeContextResponse { roles: string[], permissions: string[] }` (permiso = `'recurso.accion'`). Extender `operator.ts` (sumar `name` al `Operator`)
- [X] T003 [P] [CREAR] Montar helpers de Vitest compartidos en `src/shared/test/helpers/` (NO `tests/` raíz): mock de Axios, factory de Pinia testing, util de selección por `data-test`. Import explícito en cada spec (Vitest sin setup global) (Art. VII)

---

## Fase 2: Fundacional — Prerrequisitos Bloqueantes (Phase 2: Foundational — Blocking Prerequisites)

**Propósito (Purpose)**: capa de API, interceptor multi-tenant y perímetro del rol. Infraestructura de la que dependen TODAS las historias. **Buena parte YA existe en disco** (login/logout, interceptor con inject+whitelist+401, operatorStore): estas tareas EXTIENDEN, no recrean.

**⚠️ CRÍTICO (CRITICAL)**: ninguna historia (U2–U7) puede empezar hasta que esta fase esté completa

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T004 [P] [RED] [CREAR] Test unitario del servicio en `src/features/auth/service/__tests__/authApi.spec.ts` (carpeta `service/` singular, archivo `authApi.ts`): verifica método/ruta correctos para los NUEVOS `me` (`GET /me`) y `meContext` (`GET /me/context`) — `login`/`logout` ya existen y están cubiertos por el mock del store; mock de Axios (patrón del `useAuthStore.spec.ts` existente)
- [ ] T005 [P] [RED] [CREAR] **(tarea b)** Test unitario del interceptor en `src/api/__tests__/client.spec.ts` (el interceptor vive en `src/api/client.ts`, NO `config/axios.ts`): (1) inyecta `X-Operator-Id` cuando `operatorStore.activeId !== null` — *YA implementado*; (2) **NO** inyecta en la whitelist Opción B (`OPERATOR_WHITELIST`) — *YA implementado*; (3) endpoint operator-scoped sin header → contrato del back **400** (`operator_header_missing`), manejado defensivamente sin romper UI — *A SUMAR*; (4) **401** → `clear()` + redirect login — *YA implementado*; **403** (`operator_access_denied`) — *A SUMAR*. El RED cubre lo que falta (400/403)
- [ ] T006 [P] [RED] [CREAR] **(tarea a — mitad RED)** Test Vitest que corre la **API Node de ESLint** (`new ESLint().lintText(...)`) sobre un fixture que referencia el miembro `roles` del store de auth FUERA de `features/auth/landing.ts`, y asevera que la regla de perímetro lo MARCA. El fixture vive en carpeta **EXCLUIDA del lint general** (vía `ignores` de `eslint.config.ts`), de modo que el RED no contradice T035 (lint del repo verde) ni T033 (barrido de perímetro). Config ESLint real confirmado en disco: **`eslint.config.ts`** (flat config) — Art. VIII
- [ ] T007 [EXTENDER] Extender `src/features/auth/service/authApi.ts` (ya tiene login/logout/csrf/forgot/reset/activate/resend; **el shape de `login` NO se toca**): SUMAR `me()` → `GET /me` (desempaqueta `data`, mapea la identidad `id`+`operators[]` de `MeResponse`) y `meContext()` → `GET /me/context` (plano, sin envelope). SUMAR las rutas `me` y `meContext` en `src/config/api.routes.ts` (hoy no están). Tipar contra T002. → pone en GREEN T004
- [ ] T008 [EXTENDER] **(tarea b — GREEN)** Extender los interceptores de `src/api/client.ts`: request YA inyecta `X-Operator-Id` con whitelist Opción B; response YA maneja **401** (clear + redirect login). SUMAR el contrato §8 faltante: **403** (`operator_access_denied`) → manejo de pérdida de acceso (re-selección/logout); **400** (`operator_header_missing`) → defensivo (log, no romper UI). → pone en GREEN T005
- [ ] T009 [EXTENDER] **(tarea a — GREEN)** Agregar la regla de perímetro en **`eslint.config.ts`** (flat config, confirmado en disco) con `no-restricted-syntax` / `no-restricted-imports`: prohíbe el **member-access** a `roles` del store de auth fuera de `features/auth/landing.ts`. Granularidad: PERMITE la definición interna de `roles` en `useAuthStore.ts` y su lectura en `landing.ts`; BLOQUEA `<store>.roles` desde cualquier otro módulo. GREEN = el árbol respeta el perímetro y el lint pasa; **corre en CI** (`bitbucket-pipelines.yml`). El GREEN sobre todo `src/` se re-verifica en T033 una vez que exista `landing.ts` (US5)
- [ ] T010 [P] [EXTENDER] `src/shared/stores/operatorStore.ts` **YA EXISTE** y mayormente satisface: `available`/`activeId`/`active`/`hasMultiple`/`setAvailable`/`setActive`/`switchTo`, persiste SOLO `activeId` (`persist.pick:['activeId']`, ADR-0013). Verificar cobertura de FRONT-009; el auto-fijado de operador único es lógica de hidratación → vive en `useAuthStore.hydrate` (T014), NO acá. Cambio mínimo o nulo

**Punto de control (Checkpoint)**: fundación lista — servicio de API (con `me`/`meContext`), interceptor multi-tenant (con 400/403) y perímetro del rol operativos. Las historias U2–U7 pueden empezar.

---

## Fase 3: Historia U2 — Identidad y permisos efectivos por operador tras login (Phase 3: User Story 2) — Prioridad: P1 🎯 MVP

**Objetivo (Goal)**: tras login, la app hidrata identidad (`/me`) y roles/permisos scopeados al operador (`/me/context`) en `useAuthStore` (en memoria), en el orden de ADR-0014.

**Test Independiente (Independent Test)**: dado un login exitoso, el store expone `user` + `operators` (de `/me`) y `roles` + `permissions` (de `/me/context`) del operador activo; nada en `localStorage`/`sessionStorage`.

### Tests de la Historia U2 (Tests for User Story 2) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T011 [P] [US2] [RED] [CREAR] Extender `src/features/auth/stores/__tests__/useAuthStore.spec.ts` (ya testea login/logout) con los casos de hidratación: `hydrate()` → `/me` puebla `user`+`operators`; fijar operador → `/me/context` puebla `roles`+`permissions`; orden respetado; `can`/`canAny` correctos; nada persistido (Art. III). Mock del service `authApi` (patrón existente)

### Implementación de la Historia U2 (Implementation for User Story 2)

- [ ] T012 [US2] [EXTENDER] Extender `src/features/auth/stores/useAuthStore.ts` (Options API, feature-scoped, **D3 — NO reubicar a `shared/`**): SUMAR al state `operators`, `roles`, `permissions`, `hydrated` (hoy solo `user`); implementar `hydrate()` **reemplazando el stub `fetchMe()`** ("not implemented — wire in SANA-1"): orden `/me` → fijar operador (vía `operatorStore`) → `/me/context`. → pone en GREEN T011
- [ ] T013 [US2] [EXTENDER] SUMAR `can(p)` / `canAny(ps)` a `useAuthStore` (sobre `permissions`) — única API de autorización del resto de la app
- [ ] T014 [US2] [CREAR] Auto-fijado de operador único en la hidratación (FRONT-009): DENTRO de `useAuthStore.hydrate` (acción del store, **D3 — NO crear `composables/useAuth.ts`**), si `operators.length === 1` → `operatorStore.setActive(operators[0].id)` antes de `/me/context`

**Punto de control (Checkpoint)**: U2 funcional y testeable de forma independiente — identidad y permisos disponibles tras login.

---

## Fase 4: Historia U3 — Identidad y permisos consistentes durante la sesión (Phase 4: User Story 3) — Prioridad: P1

**Objetivo (Goal)**: fuente de verdad única; rehidratación en refresh antes de resolver rutas protegidas; recarga al cambiar operador descartando el anterior.

**Test Independiente (Independent Test)**: tras refresh con cookie vigente, el store vuelve a tener identidad/permisos antes de resolver una ruta protegida; al cambiar operador, `roles`/`permissions` reflejan el nuevo par y se descartan los del anterior.

### Tests de la Historia U3 (Tests for User Story 3) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T015 [P] [US3] [RED] [CREAR] Extender `src/features/auth/stores/__tests__/useAuthStore.spec.ts` con `reloadContext`: re-llama `/me/context` con el nuevo operador, REEMPLAZA `roles`/`permissions`, limpia cachés en memoria del operador anterior; `clearContext` + `$reset` en logout (FRONT-010)
- [ ] T016 [P] [US3] [RED] [CREAR] Extender `useAuthStore.spec.ts` con rehidratación: con cookie válida, `hydrate()` rehidrata identidad/permisos antes de resolver rutas protegidas (idempotente si `hydrated`)

### Implementación de la Historia U3 (Implementation for User Story 3)

- [ ] T017 [US3] [EXTENDER] Extender `src/features/auth/stores/useAuthStore.ts`: SUMAR `reloadContext()`; extender el `clear()` existente (hoy solo `user=null`) a `clearContext()` que vacíe `roles`/`permissions`/cachés por operador; `$reset` lo provee Pinia (Options API). → pone en GREEN T015
- [ ] T018 [US3] [CREAR] Punto de rehidratación en bootstrap/guard (**NO `composables/useAuth.ts`**): en `src/main.ts` (o el `beforeEach` del guard, T021) disparar `useAuthStore.hydrate()` si hay sesión válida y `!hydrated`, antes de resolver rutas protegidas. Reusa la acción `hydrate` (T012). → pone en GREEN T016
  - **Estado (V30):** parte *store* cerrada en `729e3b1` (`hydrate` idempotente con `if (this.hydrated) return` + getter `isAuthenticated = user !== null || hydrated`); satisface el `-> GREEN T016`. **Wiring del caller delegado a T021** (guard `async`: debe `await hydrate()` si `!hydrated` antes de resolver, porque con el getter nuevo `user`/`hydrated` arrancan en `false` tras refresh). **GAP conocido:** el disparo de `hydrate` no tiene RED automatizado en el plan (T016 es store-only; T019 cubre autorización, no el trigger); hoy solo lo valida T034 (quickstart manual). **Mitigación acordada (B+):** sumar al RED de T019 un caso `!hydrated` + sesión válida -> el guard dispara `hydrate` antes de resolver.

**Punto de control (Checkpoint)**: U2 + U3 funcionando — fuente de verdad única, consistente en navegación, refresh y cambio de operador.

---

## Fase 5: Historia U4 — Sin permiso no se accede a una vista protegida (Phase 5: User Story 4) — Prioridad: P1

**Objetivo (Goal)**: guard que devuelve 403 sin permiso (sesión válida) y redirige a login sin sesión; siempre por `can()`, nunca por rol.

**Test Independiente (Independent Test)**: usuario autenticado sin el permiso de una ruta → 403 (sin redirect a login); no autenticado → redirect a login; el guard nunca lee el rol.

### Tests de la Historia U4 (Tests for User Story 4) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T019 [P] [US4] [RED] [CREAR] Test del guard en `src/router/__tests__/guard.spec.ts`: autenticado sin `meta.permission` → vista 403 (`Forbidden403`); no autenticado → redirect `/login`; `meta.anyPermission` vía `useAuthStore.canAny`; **nunca** lee el rol (FRONT-003)

### Implementación de la Historia U4 (Implementation for User Story 4)

- [ ] T020 [P] [US4] [CREAR] `Forbidden403.vue` en `src/shared/components/Forbidden403.vue` (crear `shared/components/`; texto user-facing en español rioplatense, Art. VIII)
- [ ] T021 [US4] [CREAR] Navigation guard `beforeEach` en `src/router/guard.ts` (no existe; `router/index.ts` sí): auth check, hidratar si `!hydrated` (T018), `meta.permission`/`anyPermission` vía `useAuthStore.can`/`canAny`, 403 vs redirect login, NUNCA lee el rol. Registrar el guard en `router/index.ts`. → pone en GREEN T019
  - **Estado (V31):** HECHO en 3 commits. `f115da7` GREEN `authGuard` en `guard.ts` (B' = `requiresAuth && !hydrated -> try hydrate`, cierra el wiring de T018 + el refresh-bounce; permisos por `can`/`canAny`; `login + autenticado -> home`; augmentación `RouteMeta` D4a); `7ede6c6` fix de un artefacto de navegación duplicada en el caso `anyPermission` del spec; `8afaa3a` wiring en `router/index.ts` (reemplaza el `beforeEach` inline por `authGuard`). **GAP cerrado (plegado acá):** se registró la ruta `{ path: '/403', name: 'forbidden', component: Forbidden403, meta: { requiresAuth: true } }` — `authGuard` retorna `{ name: 'forbidden' }` (403 = decisión de ruteo, ADR-0014, Path A 2a). Suite 46/46, tsc 0, lint 0 errores. **Nota:** el wiring (que la app use `authGuard` y exista `/403`) NO tiene RED — T019 prueba el guard contra un router de fixture; el wiring se valida en T034 (quickstart manual).

**Punto de control (Checkpoint)**: U4 funcional — acceso bloqueado por permiso, aislado del contenido.

---

## Fase 6: Historia U5 — Landing por rol tras login (Phase 6: User Story 5) — Prioridad: P1

**Objetivo (Goal)**: aterrizaje post-login por mapa explícito rol→ruta-home (ADR-0014); `landing.ts` es el ÚNICO lector del rol (perímetro Art. VIII).

**Test Independiente (Independent Test)**: cada rol resuelve su ruta-home; `super-admin → /`; multi-rol toma el primer match del orden declarado.

### Tests de la Historia U5 (Tests for User Story 5) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T022 [P] [US5] [RED] [CREAR] Test de `resolveLanding` en `src/features/auth/__tests__/landing.spec.ts`: `Administrativo→/`, `Recolector→/recolector`, `Operador→/planta`, `Gerencia→/gerencia`, `Generador→/portal`, `super-admin→/` (decisión cerrada por Gaston); primer match ante multi-rol (FRONT-011/012/013)

### Implementación de la Historia U5 (Implementation for User Story 5)

- [ ] T023 [US5] [CREAR] `resolveLanding(roles)` en `src/features/auth/landing.ts` (★ ÚNICO lector de `useAuthStore().roles`; mapa de ADR-0014). → pone en GREEN T022
- [ ] T024 [US5] [EXTENDER] Cablear el redirect post-login a `resolveLanding` tras `/me/context`: en el flujo de login existente (`src/features/auth/views/LoginView.vue` o acción del store, **NO `composables/useAuth.ts`**), tras `hydrate()` resolver landing y `router.push`

**Punto de control (Checkpoint)**: U5 funcional — aterrizaje correcto por rol; perímetro del rol en su único lector.

---

## Fase 7: Historia U6 — Shell con contexto de operador, switch y nav filtrada (Phase 7: User Story 6) — Prioridad: P1

**Objetivo (Goal)**: shell que muestra el operador activo, filtra la navegación por `can()` y cierra sesión. El **switch** de operador queda DIFERIDO (T027, deuda del back).

**Test Independiente (Independent Test)**: shell muestra el operador activo; nav solo con destinos permitidos por `can()`; logout invalida la sesión. (El cambio de operador se valida cuando se levante T027.)

### Tests de la Historia U6 (Tests for User Story 6) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T025 [P] [US6] [RED] [CREAR] Test de componente `AppShell` en `src/shared/components/__tests__/AppShell.spec.ts` (`data-test`): muestra operador activo (`operatorStore.active`); switch oculto con `!hasMultiple`; nav filtrada por `can()`; logout invalida sesión (FRONT-004/007/009). **Los asserts del cambio de operador (visible+acción con `hasMultiple`) quedan DIFERIDOS con T027** (FRONT-010)

### Implementación de la Historia U6 (Implementation for User Story 6)

- [ ] T026 [US6] [CREAR] `AppShell.vue` en `src/shared/components/AppShell.vue` (indicador de operador, nav filtrada por `can()`, logout; `data-test`). El control de switch se renderiza pero su acción → T027 (DIFERIDO). → pone en GREEN T025 (salvo asserts de switch)
- [ ] T027 [US6] [DIFERIDO — BLOQUEADO por deuda del back] Acción de switch de operador (`operatorStore.setActive` → `useAuthStore.reloadContext` → `resolveLanding` + redirect si el rol cambió). **BLOQUEADA**: `OperatorResource` del back no expone `uuid` y `X-Operator-Id` se resuelve por `uuid`, mientras `/me` devuelve `id` numérico → no hay forma de mapear el operador elegido al header. FUERA del alcance de la demo del 5. **NO borrar**: se retoma cuando el back exponga `uuid` en `OperatorResource`
  - **Plan de migración `id`→`uuid` (front), para cuando el back exponga `uuid` en `OperatorResource`** (relevamiento contra disco, HEAD `e3758af`). Hoy el front usa `id` numérico de punta a punta como `X-Operator-Id`. Touch-points: **(1)** `src/features/auth/types/operator.ts` — sumar `uuid: string` al `interface Operator` (hoy `{ id: number; name: string }`); **(2)** `src/shared/stores/operatorStore.ts` — `activeId: number|null` → `string|null`, params de `setActive`/`switchTo`, predicado del getter `active` (`o.id === activeId` → por uuid), comentario de cabecera; `persist.pick:['activeId']` no cambia estructuralmente; **(3)** `src/features/auth/stores/useAuthStore.ts` `hydrate` (~`:59`) — `setActive(operators[0].uuid)` en vez de `.id`; **(4)** `src/api/client.ts` (~`:64-68`) — enviar el uuid en `X-Operator-Id` (`String()` queda no-op); **(5)** `src/features/auth/types/me.ts` + `me()` del service — confirmar que el `uuid` del nuevo resource se propaga al tipo. **Tests que se actualizan** (asumen `id` numérico literal): `operatorStore.spec.ts` (T010, 7 casos: `setActive(2)`, `active==={id:2,name}`, `setActive(999)`, `switchTo(1)`), `useAuthStore.spec.ts` (fixtures `{operators:[{id:10}]}` + assert `activeId===10`), `guard.spec.ts`/`routes.spec.ts` (caso B+/refresh mockea `me` con `{operators:[{id:10}]}`). **Decisión abierta:** sumar `uuid` junto a `id` (menos churn de tests; `id` queda para keys/display) **vs** reemplazar `id` por `uuid` (un solo identificador). Se cierra al ver qué expone el `OperatorResource` real (id+uuid o solo uuid).
- [ ] T028 [US6] [EXTENDER] Logout: `useAuthStore.logout()` YA EXISTE (best-effort: `authApi.logout` + `clear`). Extender para vaciar también `roles`/`permissions`/`operators` (`clearContext`/`$reset`, T017) y cablear el redirect a login en el flujo de UI (**NO `composables/useAuth.ts`**). FRONT-007

**Punto de control (Checkpoint)**: U6 funcional (sin switch) — shell con contexto de operador, navegación filtrada por permiso y logout. Switch pendiente de T027.

---

## Fase 8: Historia U7 — Cinco rutas core andamiadas y gateadas por permiso (Phase 8: User Story 7) — Prioridad: P1

**Objetivo (Goal)**: las 5 áreas existen como rutas con placeholder, cada una con su `meta` de permiso; 403 verificable aislado del contenido.

**Test Independiente (Independent Test)**: cada una de las 5 rutas rechaza con 403 a quien no tiene su permiso declarado (p. ej. `/planta` → 403 sin `reception.*`), aun con contenido placeholder (CA-G-06).

### Tests de la Historia U7 (Tests for User Story 7) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T029 [P] [US7] [RED] [CREAR] Test de ruteo aislado en `src/router/__tests__/routes.spec.ts`: cada una de las 5 rutas devuelve 403 para un usuario sin su `meta` de permiso (`/`→`user.view`, `/recolector`→`route.view_own`, `/planta`→any[`reception.create`,`reception.reconcile`], `/gerencia`→`dashboard.view`, `/portal`→any[`troquel.view`,`report.view`])

### Implementación de la Historia U7 (Implementation for User Story 7)

- [ ] T030 [P] [US7] [CREAR] Vistas placeholder: `AdminHome.vue`, `RecolectorHome.vue`, `PlantaHome.vue`, `GerenciaHome.vue`, `PortalHome.vue` en `src/features/{admin,recolector,planta,gerencia,portal}/views/` (features creados en T001)
- [ ] T031 [US7] [EXTENDER] Registrar las 5 rutas core con su `meta` en `src/router/index.ts` (ya existe): permission/anyPermission según tabla spec U7. → pone en GREEN T029
- [ ] T032 [P] [US7] [CREAR] Composables de permisos por área `use<Área>Permissions` en `src/features/*/hooks/` (Art. II/IV obligatorio; al menos `useUserPermissions` para admin con `user.view`)

**Punto de control (Checkpoint)**: U7 funcional — las 5 rutas existen, gateadas y testeables; cada feature posterior llena su placeholder sin tocar guard ni landing.

---

## Fase N: Pulido y Asuntos Transversales (Phase N: Polish & Cross-Cutting Concerns)

**Propósito (Purpose)**: cierre transversal de gates y verificación end-to-end.

- [ ] T033 [P] **(tarea a — GREEN total)** Verificar el perímetro Art. VIII sobre todo `src/` (el miembro `roles` del store de auth solo se referencia en `features/auth/landing.ts`) y confirmar que la regla de `eslint.config.ts` corre en CI (`bitbucket-pipelines.yml`)
- [ ] T034 [P] Correr la validación manual de `quickstart.md` (los 6 puntos: login/hidratación, landing, guard, shell, `X-Operator-Id` en requests, logout). **Nota:** el punto de switch de operador queda pendiente de T027
- [ ] T035 Verificar suite verde: `npm run test:unit` + `npm run type-check` + `npm run lint`
- [ ] T036 [P] Auditar selectores `data-test` en `AppShell.vue` y `Forbidden403.vue` (Art. VII)

---

## Dependencias y Orden de Ejecución (Dependencies & Execution Order)

### Dependencias entre Fases (Phase Dependencies)

- **Setup (Fase 1)**: sin dependencias — puede empezar de inmediato
- **Fundacional (Fase 2)**: depende de Setup — BLOQUEA todas las historias (servicio de API, interceptor, perímetro)
- **Historias U2–U7 (Fases 3–8)**: dependen de que termine la Fundacional. Por el orden de hidratación de ADR-0014, la cadena natural es **U2 → U3 → U4 → U5 → U6 → U7** (no son tan independientes como en una feature CRUD: comparten `useAuthStore`)
- **Pulido (Fase N)**: depende de que estén completas las historias deseadas (en particular T033 requiere U5 + todos los consumidores por `can()`)

### Dependencias entre Historias (User Story Dependencies)

- **U2 (P1)**: tras Fundacional. Base de identidad/permisos (`useAuthStore.hydrate`, `can/canAny`)
- **U3 (P1)**: depende de U2 (extiende `useAuthStore` con `reloadContext`/`clearContext`/`$reset` y rehidratación)
- **U4 (P1)**: depende de U2 (el guard consume `can/canAny`)
- **U5 (P1)**: depende de U2 (lee `roles` para el landing; cierra el perímetro de T009)
- **U6 (P1)**: depende de U2 + U5 (shell/nav/logout); el switch (T027) depende además de U3 pero está DIFERIDO por deuda del back
- **U7 (P1)**: depende de U4 (gating por el guard) y de las vistas placeholder (T030 sobre features de T001)

### Dentro de Cada Historia (Within Each User Story)

- Los tests DEBEN escribirse y FALLAR antes de implementar (RED → GREEN)
- Servicios/stores antes que guard/shell
- Implementación central antes que cableado/integración
- Historia completa antes de pasar a la siguiente

### Oportunidades de Paralelismo (Parallel Opportunities)

- Setup: T002 y T003 en paralelo (archivos distintos)
- Fundacional: los tests RED T004/T005/T006 en paralelo; T010 (`operatorStore`) en paralelo con el servicio/interceptor
- Dentro de cada historia, el test RED [P] corre en paralelo con los tests RED de otras historias si se staffea en paralelo. **Ojo:** T011/T015/T016 tocan el MISMO archivo (`useAuthStore.spec.ts`) → secuenciar entre sí pese al [P]
- U7: T030 (vistas placeholder) y T032 (composables) en paralelo entre sí y con T029

---

## Ejemplo de Paralelismo: Historia U7 (Parallel Example: User Story 7)

```bash
# Test RED de ruteo (primero, debe fallar):
Task: "T029 Test de ruteo aislado en src/router/__tests__/routes.spec.ts"

# Implementación en paralelo (archivos distintos):
Task: "T030 Vistas placeholder en src/features/*/views/"
Task: "T032 Composables use<Área>Permissions en src/features/*/hooks/"
```

---

## Estrategia de Implementación (Implementation Strategy)

### Incremento único U2–U7 (Single Increment)

Esta fundación es **un solo incremento**, no una serie de entregables independientes: U2–U7 están
acopladas por `useAuthStore` (todas P1) y U5 aterriza en rutas que recién existen en U7. No hay un
"MVP parcial" entregable antes de cerrar el conjunto — el valor (front autenticado, navegable y
seguro) aparece cuando la cadena completa está verde. Se ejecuta como un único tramo con
**checkpoints internos por historia** (cada uno valida su historia en aislamiento vía su test
RED→GREEN), pero la **entrega** es el incremento completo U2–U7:

1. Fase 1 (Setup) + Fase 2 (Fundacional, CRÍTICA — bloquea todo)
2. U2 → checkpoint: identidad/permisos hidratados tras login
3. U3 → checkpoint: consistencia en navegación, refresh y cambio de operador (recarga; el switch de UI es T027, DIFERIDO)
4. U4 → checkpoint: guard 403/redirect por permiso
5. U5 → checkpoint: landing por rol (cierra el perímetro Art. VIII de T009)
6. U6 → checkpoint: shell con operador y nav filtrada (sin switch)
7. U7 → checkpoint: 5 rutas gateadas; habilita la serie de 11 CRUDs P1 (fuera de scope)
8. Fase N (Pulido) → barrido transversal de gates y verificación end-to-end (quickstart.md)

El paralelismo posible dentro del incremento es acotado por el acoplamiento sobre `useAuthStore`
(detalle en Oportunidades de Paralelismo): una vez listo `useAuthStore` en U2, U3/U4/U5 pueden
solaparse parcialmente; U6 espera a U5 y U7 a U4. No se entrega ninguna historia por separado.
**T027 (switch) queda fuera del incremento de la demo del 5** por deuda del back (ver Notas).

---

## Notas (Notes)

- Tareas [P] = archivos distintos, sin dependencias
- Etiquetas de estado contra disco: **[CREAR]** no existe · **[EXTENDER]** ya existe, se amplía · **[DIFERIDO]** bloqueada por deuda del back
- La etiqueta [USx] mapea la tarea a la historia Ux de spec.md para trazabilidad
- Cada historia debe poder testearse de forma independiente (aun con el acoplamiento sobre `useAuthStore`)
- Verificar que los tests FALLAN antes de implementar (RED → GREEN; tests OBLIGATORIOS, Art. IV/VII)
- Commitear después de cada tarea o grupo lógico (gate humano de Gaston antes de cada commit)
- **Tarea (a)** = perímetro Art. VIII como regla ESLint: T006 (RED, fixture) → T009 (`eslint.config.ts` + GREEN parcial) → T033 (GREEN total en CI)
- **Tarea (b)** = 400 defensivo del interceptor: T005 (RED) → T008 (`src/api/client.ts`, GREEN), sumando 400/403; inject + whitelist Opción B + 401 YA estaban en disco
- **T027 DIFERIDO/BLOQUEADO**: el switch de operador no entra a la demo del 5 — `OperatorResource` del back no expone `uuid` (X-Operator-Id se resuelve por `uuid`, `/me` devuelve `id` numérico). Se retoma cuando el back cierre esa deuda. La tarea queda en el plan, no se borra
- Decisiones de disco aplicadas: **D1** `service/` · **D2** `authApi.ts` · **D3** `useAuthStore` in-place (feature-scoped) · **D4** contrato del back (`/me` con envelope `data`/`id`/`operators[]`; `/me/context` plano)
- **DEUDA del back (informativa, no es tarea)**: el back usa `uuid` para el usuario en `/login` y `id` en `/me` (dos identificadores del mismo user). No se correlacionan en esta unidad; inconsistencia de contrato registrada como deuda del back
- FUERA de scope: los 11 CRUDs P1 del Administrativo (cuelgan de `/`); contenido real de Recolector/Planta/Gerencia/Portal; PWA offline (SANA-4)
- Sin `data-model.md` ni `contracts/`: el front es consumidor de la API del back
