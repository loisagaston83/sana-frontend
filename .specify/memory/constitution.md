# SANA Frontend — Constitution

Principios y restricciones que gobiernan **todo** el desarrollo del frontend de SANA. Claude Code lee este archivo al inicio de cada sesión.

Para entender el dominio completo, leer en orden:
1. `docs/00-descubrir/brief.md` — qué resuelve SANA y para quién.
2. `docs/00-descubrir/glosario.md` — vocabulario del dominio.
3. `docs/01-disenar/data-model.md` — forma de los datos que llegan del back.
4. `docs/01-disenar/moscow.md` — qué entra al MVP y qué no.
5. `docs/01-disenar/adr/` — decisiones técnicas ya tomadas.

---

## I. Stack y plataforma (no negociable)

- **Framework:** Vue 3 + TypeScript.
- **Build:** Vite.
- **Estado:** Pinia con `pinia-plugin-persistedstate` solo para stores globales.
- **Router:** Vue Router.
- **Estilos:** Tailwind CSS 4 + SASS (SASS solo para casos complejos).
- **HTTP:** Axios con `withCredentials: true` (Sanctum cookie-based).
- **Testing:** Vitest + Vue Test Utils.
- **Linting:** ESLint.
- **Node:** >=22.12.0 (pineado en `.nvmrc`, ADR-0010).

Las versiones específicas (minors y patches) se gobiernan en `package.json`. Esta sección pinea solo los majors con impacto operativo en la arquitectura.

## II. Estructura por features (no negociable)

Todo código nuevo en `src/features/<nombre>/`:

```
features/<nombre>/
├── components/          # Solo componentes de este feature
├── composables/         # Lógica reactiva reutilizable
├── hooks/               # Hooks de opciones (selects, filtros)
│   └── use<Nombre>Permissions.ts   # OBLIGATORIO por feature
├── service/
│   └── <feature>.api.ts            # Todas las llamadas a la API
├── types/               # Tipos TypeScript del feature
├── views/               # Páginas montadas por el router
└── index.ts             # Barrel export
```

Compartido en `src/shared/`. Si un componente lo usan más de un feature, va a `src/shared/components/UI/`.

## III. Auth — Sanctum cookie-based (no negociable)

- `withCredentials: true` en Axios. Sin esto nada funciona.
- Flujo de login: `GET /sanctum/csrf-cookie` antes de `POST /login`. El orden importa.
- NUNCA guardar tokens en `localStorage` ni `sessionStorage`. La sesión vive en cookie HttpOnly.
- Logout: destrucción de sesión en el servidor, no limpieza de tokens.
- Ver skill `auth-sanctum-spa` para el flujo completo.

## IV. Permisos — siempre via composable (no negociable)

El `authStore` es la fuente de verdad de identidad y permisos. Se hidrata al login con la identidad y los permisos del backend.

NUNCA evaluar permisos en el template directamente:

```vue
<!-- MAL -->
<button v-if="authStore.can('pickup.create')">Nuevo</button>

<!-- BIEN -->
<button v-if="canCreate">Nuevo</button>
```

`canCreate` viene del composable `usePickupPermissions()` del feature. Cada feature tiene su propio composable de permisos.

La lógica de permisos se centraliza en el composable. Si mañana "crear" requiere combinación de permisos, se cambia en un solo lugar.

## V. PWA offline — Vista del Recolector (no negociable)

Solo la vista del Recolector funciona offline. Resto del sistema: online-only.

- Service Worker + IndexedDB (Dexie.js o WatermelonDB).
- Las entidades capturables offline (Pickup, PickupItem, PickupAttachment) se crean con UUID generado en cliente.
- Queue de sync con retry y backoff al recuperar conectividad.
- GPS se captura solo en eventos explícitos (tap del usuario), no en background continuo.
- iOS tiene limitaciones de GPS en background: no asumir que funciona cuando el browser no está en foco.

Ver skill `ejecutar-front` sección PWA offline.

## VI. Operador activo — multi-tenant

El `operatorStore` guarda el operador activo. El interceptor de Axios lo inyecta como header `X-Operator-Id` en cada request.

NUNCA hacer requests sin este header en endpoints que lo requieren. El backend devuelve 422 si falta.

## VII. Tests (no negociable)

No hay QA externo.

Obligatorio:
- Test unitario para composables con lógica (especialmente los de permisos).
- Test de componentes con lógica condicional o validaciones complejas.
- Test de servicios de API (mockear Axios).

Selectores de test: usar `data-test="..."`, nunca clases Tailwind (frágiles ante refactor visual).

Sin test la tarea no está terminada. Ver skill `testing-vitest` para patrones.

## VIII. Convenciones

- Nombres en inglés en código. Texto user-facing en español rioplatense.
- No usar `import.meta.env` directamente. Pasar por `src/config/env.ts` con validación.
- No usar `localStorage`/`sessionStorage` para sesión o permisos.
- No evaluar roles (`hasRole(...)`) para lógica de UI. Permisos siempre.
- Alias `@/` para imports desde `src/`. Sin paths relativos largos.
- No usar watchers para sincronizar estado que debería ser `computed`.

## IX. Won't Have en MVP

Si aparece una tarea relacionada con esto, rechazarla:

- App nativa (RN/Flutter).
- Tracking GPS continuo.
- Multi-idioma (i18n) — español hardcoded.
- Editor de plantillas de reporte.
- Integración con SIMEL o AFIP en el front.

## X. Flujo SDD con spec-kit

Para cada feature del MoSCoW:

```
/speckit-specify  → describe la feature (basarse en moscow.md y docs/01-disenar/flujos/)
/speckit-clarify  → si hay ambigüedad antes de planificar
/speckit-plan     → plan técnico con Vue 3 + este stack
/speckit-tasks    → breakdown con [P] para tareas paralelas
/speckit-implement → ejecutar
```

Specs en `.specify/specs/<NNN>-<feature>/`. Antes de /speckit-implement verificar que el contrato de API está definido (OpenAPI o flujo en `docs/01-disenar/flujos/`). El front no decide la forma de los datos — la acuerda con el back.
