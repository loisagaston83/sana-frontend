# SANA — Frontend

SPA para la plataforma de trazabilidad y gestión de residuos especiales.

Este archivo es el **contexto raíz** para trabajar con IA en este repo. Se carga siempre. Mantener corto: detalles operativos viven en `.claude/skills/`.

## Stack

- **Framework**: Vue 3 + TypeScript
- **Build**: Vite
- **Estado**: Pinia (con `pinia-plugin-persistedstate`)
- **Router**: Vue Router
- **Estilos**: Tailwind CSS 4 + SASS
- **HTTP**: Axios (con `withCredentials: true` para Sanctum)
- **Testing**: Vitest + Vue Test Utils
- **Linting**: ESLint
- **Node**: >=22.12.0 (pineado en `.nvmrc`, ADR-0010)

## Paquetes clave

| Paquete                  | Uso                                         |
| ------------------------ | ------------------------------------------- |
| `@headlessui/vue`        | Componentes accesibles (modales, dropdowns) |
| `@heroicons/vue`         | Iconografía                                 |
| `@vueuse/core`           | Composables utilitarios                     |
| `sweetalert2`            | Alertas y confirmaciones                    |
| `vue-multiselect`        | Selects avanzados                           |
| `@vuepic/vue-datepicker` | Date picker                                 |
| `vite-plugin-pwa`        | PWA del Recolector (SW + manifest, ADR-0006) |
| `dexie`                  | IndexedDB: cola offline + cache (ADR-0006)  |

Heredado del estilo Matrice. Sumar paquetes solo cuando se justifique en un ADR (`docs/01-disenar/adr/`).

## Arquitectura

Organización **por features** en `src/features/`. Cada feature sigue:

```
features/<nombre>/
├── components/     # Componentes Vue del feature
├── composables/    # Lógica reutilizable
├── hooks/          # Hooks de opciones (e.g. para selects)
├── service/        # Llamadas a la API
├── types/          # Tipos TypeScript
└── index.ts        # Barrel export
```

Compartido en `src/shared/`: `components/UI/`, `store/`, `services/`, `utils/`, `types/`, `i18n/`.

Configuración en `src/config/`: `api.routes.ts`, `axios.ts`, `auth.config.ts`, `env.ts`.

## Autenticación

Sanctum **cookie-based** contra un backend en subdominio del mismo padre. El flujo y la configuración (CSRF, `withCredentials`, dominios) está en la skill `auth-sanctum-spa`. **No replicar acá**.

Regla rápida: nunca guardar tokens en `localStorage` o `sessionStorage`. La sesión vive en una cookie `HttpOnly` que el navegador maneja. Si ves código tocando tokens manualmente, está mal.

## Roles y permisos

Fuente de verdad: `permissionsStore` (Pinia). Se hidrata al login con la lista de **permisos** devuelta por `GET /auth/me`. Los **nombres de rol** son solo para mostrar — la UI condiciona por **permiso**, no por rol.

Patrón: un composable por feature (`useClaimPermissions`, `useManifestPermissions`, etc.) que expone los `computed` de UI:

```ts
// src/features/manifest/hooks/useManifestPermissions.ts
export function useManifestPermissions() {
  const p = usePermissionsStore()
  return {
    canCreate: computed(() => p.has('manifest.create')),
    canApprove: computed(() => p.has('manifest.approve')),
    canExport: computed(() => p.has('manifest.export')),
  }
}
```

Nunca evaluar permisos en el template directamente, siempre via composable. Detalle en `auth-sanctum-spa`.

## Operador activo (multi-tenant)

El frontend guarda el operador activo en `operatorStore` y lo envía como header `X-Operator-Id` en cada request (interceptor de Axios). Si el usuario tiene un solo operador, se setea automáticamente al login; si tiene varios, hay un selector.

## Cómo trabajamos con IA (DDE)

Este proyecto usa metodología **DDE — Descubrir / Diseñar / Ejecutar**.

| Fase      | Skill                            | Carpeta              | Carga en contexto                   |
| --------- | -------------------------------- | -------------------- | ----------------------------------- |
| Descubrir | `descubrir`                      | `docs/00-descubrir/` | brief, supuestos, riesgos, glosario |
| Diseñar   | `disenar`                        | `docs/01-disenar/`   | ADRs, wireframes, contratos API     |
| Ejecutar  | `ejecutar-front` + especializada | feature tocado + ADR | módulo tocado, no todo `src/`       |

**Regla de oro de tokens**: al pedir algo a la IA, decir en qué fase estás y en qué feature. La skill `ejecutar-front` define exactamente qué cargar para tareas comunes (crear feature, agregar pantalla, agregar permiso).

## Comandos frecuentes

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run test:unit    # Tests
npm run type-check   # Type check
npm run lint         # Lint
```

## Git

- `main` — producción
- `develop` — integración, rama base para features
- `feature/SANA-*` — features individuales por ticket

Flujo: `feature/SANA-*` → PR → `develop` → `main`.

Convenciones: skill `commits-y-prs`.

## Variables de entorno

```
VITE_API_BASE_URL=http://sanaback.local
VITE_APP_DOMAIN=sana.local
```

Las cookies de sesión funcionan porque front y back comparten dominio padre. Detalle en skill `auth-sanctum-spa`.

## Docker / CI

- Dockerfile en raíz
- CI/CD via Bitbucket Pipelines (`bitbucket-pipelines.yml`)

## Qué NO hacer en este repo

- No usar `localStorage` ni `sessionStorage` para datos de sesión o tokens.
- No evaluar permisos directamente en templates — pasar siempre por composables.
- No agregar dependencias sin ADR.
- No usar `import.meta.env` directo — pasar siempre por `src/config/env.ts` con validación de Zod (o equivalente).
- No reproducir contenido de skills en otros archivos.

<!-- SPECKIT START -->
Plan activo: `.specify/specs/001-auth-multi-tenant/plan.md` (SANA-1 front — fundación U2–U7)
<!-- SPECKIT END -->
