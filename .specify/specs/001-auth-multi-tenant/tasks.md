---
description: "Lista de tareas — SANA-1 (front) fundación de front autenticado (U2–U7)"
---

# Tareas — SANA-1 (front): Fundación de front autenticado (U2–U7)  (Tasks)

**Input**: Documentos de diseño desde `.specify/specs/001-auth-multi-tenant/`

**Prerrequisitos (Prerequisites)**: plan.md (requerido), spec.md (requerido para las historias de usuario), research.md, quickstart.md. **No hay** data-model.md ni contracts/ (el front es consumidor de la API; D-METODO-SPECKIT §5).

**Tests (Tests)**: las historias incluyen tareas de test. En SANA los tests son OBLIGATORIOS (constitución Art. IV/VII, TDD no-negociable): se escriben PRIMERO y deben FALLAR antes de implementar (RED → GREEN). NO son opcionales.

**Organización (Organization)**: las tareas se agrupan por historia de usuario (U2–U7) para permitir implementar y testear cada historia de forma independiente. Las etiquetas `[US2]`–`[US7]` mapean a las historias U2–U7 de spec.md.

> **Nota.** tasks.md generado por `/speckit-tasks` desde plan.md + spec.md. Scope: U2–U7
> (fundación de front autenticado). **FUERA de scope:** los 11 CRUDs P1 del Administrativo
> (serie posterior, cuelgan de `/` ya andamiada — spec §7). Anclas EN preservadas; gates
> RED/GREEN explícitos. Selectores `data-test` (Art. VII).

## Formato (Format): `[ID] [P?] [Story] Description`

- **[P]**: puede correr en paralelo (archivos distintos, sin dependencias)
- **[Story]**: a qué historia de usuario pertenece la tarea (US2–US7)
- **[RED]**: test que se escribe PRIMERO y debe FALLAR antes de implementar
- Incluir rutas de archivo exactas en las descripciones

## Convenciones de Rutas (Path Conventions)

- App web — frontend (Art. II, estructura por features): código en `src/`, tests colocados por feature en `src/**/__tests__/` (o `*.spec.ts`) y helpers en `tests/helpers/`.
- Rutas concretas tomadas de plan.md §Project Structure.

---

## Fase 1: Setup — Infraestructura Compartida (Phase 1: Setup — Shared Infrastructure)

**Propósito (Purpose)**: andamiaje de carpetas, tipos del contrato y arnés de tests. Sin lógica de negocio.

- [ ] T001 Andamiar la estructura por features en `src/`: carpetas `features/{auth,admin,recolector,planta,gerencia,portal}`, `shared/stores/`, `shared/components/`, `router/` + barrels `index.ts`, según plan.md §Project Structure
- [ ] T002 [P] Definir los tipos del contrato de identidad en `src/features/auth/types/auth.types.ts`: `User {id,name,email}`, `Operator`, `MeResponse {data:{id,name,email,operators[]}}`, `MeContextResponse {roles[],permissions[]}` (spec §8)
- [ ] T003 [P] Montar helpers de Vitest en `tests/helpers/`: mock de Axios, factory de Pinia testing, util de selección por `data-test` (Art. VII)

---

## Fase 2: Fundacional — Prerrequisitos Bloqueantes (Phase 2: Foundational — Blocking Prerequisites)

**Propósito (Purpose)**: capa de API, interceptor multi-tenant y perímetro del rol. Infraestructura de la que dependen TODAS las historias.

**⚠️ CRÍTICO (CRITICAL)**: ninguna historia (U2–U7) puede empezar hasta que esta fase esté completa

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T004 [P] [RED] Test unitario del servicio de auth en `src/features/auth/services/__tests__/auth.api.spec.ts`: verifica método/ruta correctos para `login`, `logout`, `GET /me`, `GET /me/context` (mock de Axios)
- [ ] T005 [P] [RED] **(tarea b)** Test unitario del interceptor de Axios en `src/config/__tests__/axios.spec.ts`: (1) inyecta `X-Operator-Id` cuando hay `activeOperatorId`; (2) **NO** inyecta el header en flujos pre-sesión (whitelist Opción B: login, `/me`); (3) ante endpoint operator-scoped sin `X-Operator-Id`, el contrato del back es **400** (`operator_header_missing`) y el interceptor lo maneja defensivamente sin romper la UI; (4) mapea **401**→`clearContext`+redirect login y **403**→`operator_access_denied`
- [ ] T006 [P] [RED] **(tarea a — mitad RED)** Test Vitest en `src/config/eslint/__tests__/perimeter-rule.spec.ts` que corre la **API Node de ESLint** (`new ESLint().lintText(...)`) sobre un fixture `tests/fixtures/perimeter/roles-leak.ts` —que referencia `authStore.roles` FUERA de `features/auth/landing.ts`— y asevera que la regla de perímetro lo MARCA. El fixture vive en una carpeta **EXCLUIDA del lint general del proyecto** (vía `ignores`), de modo que el RED no contradice T035 (lint del repo verde) ni T033 (barrido de perímetro) — Art. VIII
- [ ] T007 Implementar el servicio de auth en `src/features/auth/services/auth.api.ts` (`login`, `logout`, `GET /me`, `GET /me/context`) → pone en GREEN T004
- [ ] T008 **(tarea b — GREEN)** Implementar los interceptores en `src/config/axios.ts`: request inyecta `X-Operator-Id` (Art. VI) con whitelist Opción B (no en pre-sesión); response aplica el contrato §8 (401/403/400) → pone en GREEN T005
- [ ] T009 **(tarea a — GREEN)** Configurar la regla ESLint de perímetro (`no-restricted-syntax` / `no-restricted-imports`): prohíbe el acceso a `authStore.roles` fuera de `features/auth/landing.ts`. **Confirmar el nombre real del config ESLint (`eslint.config.{ts,js}` vs `.eslintrc`) en el PASO 0 de implement y ajustar el path en consecuencia** (no hardcodear). Granularidad: la regla PERMITE la definición interna de `roles` dentro de `authStore.ts` y su lectura en `landing.ts`; BLOQUEA el **member-access** `authStore.roles` (acceso `.roles` sobre la instancia del store) desde cualquier otro módulo — apunta al acceso externo al miembro, no al identificador `roles` en general. GREEN = el árbol real respeta el perímetro y el lint pasa; **corre en CI** (`bitbucket-pipelines.yml`). El GREEN sobre todo `src/` se re-verifica en Pulido (T033) una vez que existan `landing.ts` (US5) y todos los consumidores por `can()`
- [ ] T010 [P] `operatorStore` en `src/shared/stores/operatorStore.ts`: `activeOperatorId`, **persiste SOLO el id** (preferencia de UI), fijado automático cuando `operators.length === 1` (FRONT-009; extiende lo ya existente, ADR-0013)

**Punto de control (Checkpoint)**: fundación lista — servicio de API, interceptor multi-tenant y perímetro del rol operativos. Las historias U2–U7 pueden empezar.

---

## Fase 3: Historia U2 — Identidad y permisos efectivos por operador tras login (Phase 3: User Story 2) — Prioridad: P1 🎯 MVP

**Objetivo (Goal)**: tras login, la app hidrata identidad (`/me`) y roles/permisos scopeados al operador (`/me/context`) en un store en memoria, en el orden de ADR-0014.

**Test Independiente (Independent Test)**: dado un login exitoso, el store expone `user` + `operators` (de `/me`) y `roles` + `permissions` (de `/me/context`) del operador activo; nada en `localStorage`/`sessionStorage`.

### Tests de la Historia U2 (Tests for User Story 2) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T011 [P] [US2] [RED] Test unitario de hidratación de `authStore` en `src/shared/stores/__tests__/authStore.spec.ts`: `login → /me` puebla `user`+`operators`; fijar operador → `/me/context` puebla `roles`+`permissions`; se respeta el orden; `can`/`canAny` correctos; nada persistido (Art. III)

### Implementación de la Historia U2 (Implementation for User Story 2)

- [ ] T012 [US2] Implementar estado + `hydrate()` de `authStore` en `src/shared/stores/authStore.ts` (EN MEMORIA: `user`, `operators`, `roles`, `permissions`, `hydrated`; orden `/me` → fijar operador → `/me/context`) → pone en GREEN T011
- [ ] T013 [US2] Implementar `can(p)` / `canAny(ps)` en `src/shared/stores/authStore.ts` (única API de autorización del resto de la app)
- [ ] T014 [US2] Cablear el auto-fijado de operador único en la hidratación (usa `operatorStore` de T010; FRONT-009) en `src/features/auth/composables/useAuth.ts`

**Punto de control (Checkpoint)**: U2 funcional y testeable de forma independiente — identidad y permisos disponibles tras login.

---

## Fase 4: Historia U3 — Identidad y permisos consistentes durante la sesión (Phase 4: User Story 3) — Prioridad: P1

**Objetivo (Goal)**: fuente de verdad única; rehidratación en refresh antes de resolver rutas protegidas; recarga al cambiar operador descartando el anterior.

**Test Independiente (Independent Test)**: tras refresh con cookie vigente, el store vuelve a tener identidad/permisos antes de resolver una ruta protegida; al cambiar operador, `roles`/`permissions` reflejan el nuevo par y se descartan los del anterior.

### Tests de la Historia U3 (Tests for User Story 3) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T015 [P] [US3] [RED] Test unitario de `reloadContext` en `src/shared/stores/__tests__/authStore.reload.spec.ts`: re-llama `/me/context` con el nuevo operador, REEMPLAZA `roles`/`permissions`, limpia cachés en memoria del operador anterior; `clearContext` + `$reset` en logout (FRONT-010)
- [ ] T016 [P] [US3] [RED] Test unitario de rehidratación en refresh en `src/shared/stores/__tests__/authStore.rehydrate.spec.ts`: con cookie válida, el store rehidrata identidad/permisos antes de resolver rutas protegidas

### Implementación de la Historia U3 (Implementation for User Story 3)

- [ ] T017 [US3] Implementar `reloadContext()` + `clearContext()` + `$reset` en `src/shared/stores/authStore.ts` → pone en GREEN T015
- [ ] T018 [US3] Implementar el punto de rehidratación (bootstrap/guard dispara `hydrate()` si hay sesión válida y `!hydrated`) en `src/features/auth/composables/useAuth.ts` → pone en GREEN T016

**Punto de control (Checkpoint)**: U2 + U3 funcionando — fuente de verdad única, consistente en navegación, refresh y cambio de operador.

---

## Fase 5: Historia U4 — Sin permiso no se accede a una vista protegida (Phase 5: User Story 4) — Prioridad: P1

**Objetivo (Goal)**: guard que devuelve 403 sin permiso (sesión válida) y redirige a login sin sesión; siempre por `can()`, nunca por rol.

**Test Independiente (Independent Test)**: usuario autenticado sin el permiso de una ruta → 403 (sin redirect a login); no autenticado → redirect a login; el guard nunca lee el rol.

### Tests de la Historia U4 (Tests for User Story 4) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T019 [P] [US4] [RED] Test unitario del guard en `src/router/__tests__/guard.spec.ts`: autenticado sin `meta.permission` → vista 403 (`Forbidden403`); no autenticado → redirect `/login`; `meta.anyPermission` vía `canAny`; **nunca** lee el rol (FRONT-003)

### Implementación de la Historia U4 (Implementation for User Story 4)

- [ ] T020 [P] [US4] Implementar `Forbidden403.vue` en `src/shared/components/Forbidden403.vue` (texto user-facing en español rioplatense, Art. VIII)
- [ ] T021 [US4] Implementar el navigation guard `beforeEach` en `src/router/guard.ts` (auth check, hidratar si hace falta, `meta.permission`/`anyPermission` vía `can`/`canAny`, 403 vs redirect login, NUNCA lee el rol) → pone en GREEN T019

**Punto de control (Checkpoint)**: U4 funcional — acceso bloqueado por permiso, aislado del contenido.

---

## Fase 6: Historia U5 — Landing por rol tras login (Phase 6: User Story 5) — Prioridad: P1

**Objetivo (Goal)**: aterrizaje post-login por mapa explícito rol→ruta-home (ADR-0014); `landing.ts` es el ÚNICO lector del rol (perímetro Art. VIII).

**Test Independiente (Independent Test)**: cada rol resuelve su ruta-home; `super-admin → /`; multi-rol toma el primer match del orden declarado.

### Tests de la Historia U5 (Tests for User Story 5) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T022 [P] [US5] [RED] Test unitario de `resolveLanding` en `src/features/auth/__tests__/landing.spec.ts`: `Administrativo→/`, `Recolector→/recolector`, `Operador→/planta`, `Gerencia→/gerencia`, `Generador→/portal`, `super-admin→/`; primer match ante multi-rol (FRONT-011/012/013)

### Implementación de la Historia U5 (Implementation for User Story 5)

- [ ] T023 [US5] Implementar `resolveLanding(roles)` en `src/features/auth/landing.ts` (★ ÚNICO lector de `authStore.roles`; mapa de ADR-0014) → pone en GREEN T022
- [ ] T024 [US5] Cablear el redirect post-login a `resolveLanding` tras `/me/context` en `src/features/auth/composables/useAuth.ts`

**Punto de control (Checkpoint)**: U5 funcional — aterrizaje correcto por rol; perímetro del rol en su único lector.

---

## Fase 7: Historia U6 — Shell con contexto de operador, switch y nav filtrada (Phase 7: User Story 6) — Prioridad: P1

**Objetivo (Goal)**: shell que muestra el operador activo, permite cambiarlo (si >1), filtra la navegación por `can()` y cierra sesión.

**Test Independiente (Independent Test)**: mono-operador no ve "Cambiar operador"; multi-operador sí, y al cambiar recarga permisos, re-filtra nav y redirige si el rol difiere; nav solo con destinos permitidos; logout invalida la sesión.

### Tests de la Historia U6 (Tests for User Story 6) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T025 [P] [US6] [RED] Test de componente de `AppShell` en `src/shared/components/__tests__/AppShell.spec.ts` (selectores `data-test`): muestra operador activo; switch oculto con 1 operador, visible con >1; al cambiar → `reloadContext` + re-filtra nav + redirige si el rol difiere; nav filtrada por `can()`; logout invalida sesión (FRONT-004/007/009/010)

### Implementación de la Historia U6 (Implementation for User Story 6)

- [ ] T026 [US6] Implementar `AppShell.vue` en `src/shared/components/AppShell.vue` (indicador de operador, switch condicional a >1, nav filtrada por `can()`, logout; `data-test`) → pone en GREEN T025
- [ ] T027 [US6] Implementar la acción de switch de operador: `operatorStore.set(id)` → `authStore.reloadContext()` → `resolveLanding` y redirect si el rol cambió (en `AppShell.vue` / composable de shell)
- [ ] T028 [US6] Implementar logout en `src/features/auth/composables/useAuth.ts`: invalidación en el server + `authStore.$reset` + redirect login (FRONT-007)

**Punto de control (Checkpoint)**: U6 funcional — shell con contexto de operador, switch y navegación filtrada por permiso.

---

## Fase 8: Historia U7 — Cinco rutas core andamiadas y gateadas por permiso (Phase 8: User Story 7) — Prioridad: P1

**Objetivo (Goal)**: las 5 áreas existen como rutas con placeholder, cada una con su `meta` de permiso; 403 verificable aislado del contenido.

**Test Independiente (Independent Test)**: cada una de las 5 rutas rechaza con 403 a quien no tiene su permiso declarado (p. ej. `/planta` → 403 sin `reception.*`), aun con contenido placeholder (CA-G-06).

### Tests de la Historia U7 (Tests for User Story 7) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T029 [P] [US7] [RED] Test de ruteo aislado en `src/router/__tests__/routes.spec.ts`: cada una de las 5 rutas devuelve 403 para un usuario sin su `meta` de permiso (`/`→`user.view`, `/recolector`→`route.view_own`, `/planta`→any[`reception.create`,`reception.reconcile`], `/gerencia`→`dashboard.view`, `/portal`→any[`troquel.view`,`report.view`])

### Implementación de la Historia U7 (Implementation for User Story 7)

- [ ] T030 [P] [US7] Vistas placeholder: `AdminHome.vue`, `RecolectorHome.vue`, `PlantaHome.vue`, `GerenciaHome.vue`, `PortalHome.vue` en `src/features/{admin,recolector,planta,gerencia,portal}/views/`
- [ ] T031 [US7] Registrar las 5 rutas con su `meta` en `src/router/index.ts` (permission/anyPermission según tabla spec U7) → pone en GREEN T029
- [ ] T032 [P] [US7] Composables de permisos por área `use<Área>Permissions` en `src/features/*/hooks/` (Art. II/IV obligatorio; al menos `useUserPermissions` para admin con `user.view`)

**Punto de control (Checkpoint)**: U7 funcional — las 5 rutas existen, gateadas y testeables; cada feature posterior llena su placeholder sin tocar guard ni landing.

---

## Fase N: Pulido y Asuntos Transversales (Phase N: Polish & Cross-Cutting Concerns)

**Propósito (Purpose)**: cierre transversal de gates y verificación end-to-end.

- [ ] T033 [P] **(tarea a — GREEN total)** Verificar el perímetro Art. VIII sobre todo `src/` (`authStore.roles` solo en `features/auth/landing.ts`) y confirmar que la regla corre en CI (`bitbucket-pipelines.yml`)
- [ ] T034 [P] Correr la validación manual de `quickstart.md` (los 6 puntos: login/hidratación, landing, guard, shell+switch, `X-Operator-Id` en requests, logout)
- [ ] T035 Verificar suite verde: `npm run test:unit` + `npm run type-check` + `npm run lint`
- [ ] T036 [P] Auditar selectores `data-test` en `AppShell.vue` y `Forbidden403.vue` (Art. VII)

---

## Dependencias y Orden de Ejecución (Dependencies & Execution Order)

### Dependencias entre Fases (Phase Dependencies)

- **Setup (Fase 1)**: sin dependencias — puede empezar de inmediato
- **Fundacional (Fase 2)**: depende de Setup — BLOQUEA todas las historias (servicio de API, interceptor, perímetro)
- **Historias U2–U7 (Fases 3–8)**: dependen de que termine la Fundacional. Por el orden de hidratación de ADR-0014, la cadena natural es **U2 → U3 → U4 → U5 → U6 → U7** (no son tan independientes como en una feature CRUD: comparten `authStore`)
- **Pulido (Fase N)**: depende de que estén completas las historias deseadas (en particular T033 requiere U5 + todos los consumidores por `can()`)

### Dependencias entre Historias (User Story Dependencies)

- **U2 (P1)**: tras Fundacional. Base de identidad/permisos (`authStore.hydrate`, `can/canAny`)
- **U3 (P1)**: depende de U2 (extiende `authStore` con `reloadContext`/`clearContext`/`$reset` y rehidratación)
- **U4 (P1)**: depende de U2 (el guard consume `can/canAny`)
- **U5 (P1)**: depende de U2 (lee `roles` para el landing; cierra el perímetro de T009)
- **U6 (P1)**: depende de U2 + U3 + U5 (switch usa `reloadContext` + `resolveLanding`)
- **U7 (P1)**: depende de U4 (gating por el guard) y de las vistas placeholder

### Dentro de Cada Historia (Within Each User Story)

- Los tests DEBEN escribirse y FALLAR antes de implementar (RED → GREEN)
- Servicios/stores antes que guard/shell
- Implementación central antes que cableado/integración
- Historia completa antes de pasar a la siguiente

### Oportunidades de Paralelismo (Parallel Opportunities)

- Setup: T002 y T003 en paralelo (archivos distintos)
- Fundacional: los tests RED T004/T005/T006 en paralelo; T010 (`operatorStore`) en paralelo con el servicio/interceptor
- Dentro de cada historia, el test RED [P] corre en paralelo con los tests RED de otras historias si se staffea en paralelo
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
acopladas por `authStore` (todas P1) y U5 aterriza en rutas que recién existen en U7. No hay un "MVP
parcial" entregable antes de cerrar el conjunto — el valor (front autenticado, navegable y seguro)
aparece cuando la cadena completa está verde. Se ejecuta como un único tramo con **checkpoints
internos por historia** (cada uno valida su historia en aislamiento vía su test RED→GREEN), pero la
**entrega** es el incremento completo U2–U7:

1. Fase 1 (Setup) + Fase 2 (Fundacional, CRÍTICA — bloquea todo)
2. U2 → checkpoint: identidad/permisos hidratados tras login
3. U3 → checkpoint: consistencia en navegación, refresh y cambio de operador
4. U4 → checkpoint: guard 403/redirect por permiso
5. U5 → checkpoint: landing por rol (cierra el perímetro Art. VIII de T009)
6. U6 → checkpoint: shell con operador, switch y nav filtrada
7. U7 → checkpoint: 5 rutas gateadas; habilita la serie de 11 CRUDs P1 (fuera de scope)
8. Fase N (Pulido) → barrido transversal de gates y verificación end-to-end (quickstart.md)

El paralelismo posible dentro del incremento es acotado por el acoplamiento sobre `authStore`
(detalle en Oportunidades de Paralelismo): una vez listo `authStore` en U2, U3/U4/U5 pueden solaparse
parcialmente; U6 espera a U3+U5 y U7 a U4. No se entrega ninguna historia por separado.

---

## Notas (Notes)

- Tareas [P] = archivos distintos, sin dependencias
- La etiqueta [USx] mapea la tarea a la historia Ux de spec.md para trazabilidad
- Cada historia debe poder testearse de forma independiente (aun con el acoplamiento sobre `authStore`)
- Verificar que los tests FALLAN antes de implementar (RED → GREEN; tests OBLIGATORIOS, Art. IV/VII)
- Commitear después de cada tarea o grupo lógico (gate humano de Gaston antes de cada commit)
- **Tarea (a)** = perímetro Art. VIII como regla ESLint: T006 (RED, fixture) → T009 (config + GREEN parcial) → T033 (GREEN total en CI)
- **Tarea (b)** = 400 defensivo del interceptor: T005 (RED) → T008 (GREEN), incluye whitelist Opción B (no inyecta header pre-sesión)
- FUERA de scope: los 11 CRUDs P1 del Administrativo (serie posterior, cuelgan de `/`); contenido real de Recolector/Planta/Gerencia/Portal; PWA offline (SANA-4)
- Sin `data-model.md` ni `contracts/`: el front es consumidor de la API del back
