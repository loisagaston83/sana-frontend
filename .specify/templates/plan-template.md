# Plan de Implementación — [FEATURE]  (Implementation Plan)

**Rama (Branch)**: `[###-feature-name]` | **Fecha (Date)**: [DATE] | **Spec**: [link]

**Input**: Especificación de la feature desde `.specify/specs/[###-feature]/spec.md`

> **Nota.** Esta plantilla la completa el comando `/speckit-plan`. Los encabezados llevan el
> nombre en español con el ancla en inglés entre paréntesis: el cuerpo y la lectura son en
> español (convención SANA, D-METODO-SPECKIT), y el string en inglés se conserva para que el
> flujo del comando referencie cada sección sin ambigüedad. Idioma de contenido: español
> rioplatense. NO borrar las anclas en inglés de los encabezados.

## Resumen (Summary)

[Extraído de la spec: requerimiento primario + enfoque técnico. QUÉ resuelve esta feature y
con qué aproximación, en 3-5 líneas. No reabrir el QUÉ: la spec ya lo fijó.]

## Contexto Técnico (Technical Context)

<!--
  ACCIÓN REQUERIDA: reemplazar con los detalles técnicos reales de la feature.
  El stack base ya está pre-cargado (es fijo por Constitución, Artículo I). Marcar
  cualquier incógnita como NEEDS CLARIFICATION.
-->

**Lenguaje/Versión (Language/Version)**: TypeScript 5.x sobre Vue 3 (Composition API)
**Dependencias primarias (Primary Dependencies)**: Vue Router, Pinia, Axios (`withCredentials`), Tailwind 4
**Build/Tooling**: Vite
**Almacenamiento (Storage)**: N/A en el cliente — sesión en cookie HttpOnly (Sanctum); sin tokens/permisos en `localStorage`/`sessionStorage` (Art. III, VIII)
**Testing (Testing)**: Vitest + Vue Test Utils; selectores `data-test` (Art. VII)
**Plataforma objetivo (Target Platform)**: SPA web (navegadores modernos)
**Tipo de proyecto (Project Type)**: aplicación web — frontend (consumidor de la API del back)
**Objetivos de rendimiento (Performance Goals)**: [si aplica; si no, N/A]
**Restricciones (Constraints)**: multi-tenant por `X-Operator-Id` en cada request (Art. VI); autorización por permiso `can('x.y')`, nunca por rol (Art. IV); offline-first SOLO en la vista del Recolector (Art. V)
**Escala/Alcance (Scale/Scope)**: [pantallas/áreas que toca esta feature]

## Chequeo de Constitución (Constitution Check)

*GATE: debe pasar antes de la investigación de Phase 0. Re-chequear después del diseño de Phase 1.*

[Gates derivados de la constitución frontend (`.specify/memory/constitution.md`). Listar el
artículo y cómo esta feature lo respeta o, si lo viola, justificarlo en Complexity Tracking.
Mínimos a verificar en el front: Art. III (sesión cookie, sin tokens en storage) · Art. IV
(permisos vía composable, nunca en template) · Art. V (offline solo Recolector) · Art. VI
(operador activo / `X-Operator-Id`) · Art. VII (tests) · Art. VIII (no `hasRole` para UI).]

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

<!--
  Estructura por features del front (Constitución, Artículo II). Reemplazar/expandir con las
  rutas reales de la feature. NO incluir etiquetas de "Opción".
-->

```text
src/
├── features/<area>/        # una carpeta por área/feature
│   ├── views/              # vistas montadas por el router
│   ├── components/
│   ├── hooks/use<Nombre>Permissions.ts   # composable de permisos OBLIGATORIO por feature (Art. IV)
│   └── services/           # llamadas a la API
├── stores/                 # Pinia (identidad/permisos, operador activo)
├── router/                 # rutas + navigation guards (meta.permission / anyPermission / requiresAuth)
└── lib/ | shared/          # axios con withCredentials, interceptores (X-Operator-Id)

tests/  (o *.spec.ts colocados por feature)
├── unit/                   # composables de permisos, lógica de stores
└── component/              # componentes con lógica condicional (data-test)
```

**Decisión de estructura (Structure Decision)**: [documentar la estructura elegida y referenciar
las carpetas reales de esta feature, según la estructura por features del Artículo II.]

## Seguimiento de Complejidad (Complexity Tracking)

> **Completar SOLO si el Chequeo de Constitución tiene violaciones que haya que justificar.**

| Violación | Por qué es necesaria | Alternativa más simple, y por qué se descartó |
|-----------|----------------------|------------------------------------------------|
| [ej. acceso directo en vez de composable] | [necesidad concreta] | [por qué la vía constitucional no alcanza] |
