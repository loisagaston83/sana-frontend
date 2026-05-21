---
name: ejecutar-front
description: Activar durante implementación de código en el frontend Vue. Cuando el usuario pide crear pantallas, componentes, composables, stores, llamadas a la API, o modificar código existente del frontend. También cuando dice "implementá", "codeá la pantalla", "creá el componente", "agregá el form", "fixeá el bug", o cualquier tarea concreta sobre archivos Vue, TS, o de configuración del SPA. NO usar para diseño previo ni para discusiones de arquitectura.
---

# Skill: Ejecutar Frontend (DDE Fase 3)

Trabajás en la fase **Ejecutar** del proyecto SANA front. Acá se codea contra lo diseñado. Minimizar contexto a lo justo para la tarea.

## Qué leer

Cargar solo lo siguiente, en orden y según aplique:

1. `CLAUDE.md` raíz — siempre.
2. **ADR(s) relevantes** — solo los que tocan el área de la tarea.
3. **Flujo de la feature** — `docs/01-disenar/flujos/<feature>.md`.
4. **Wireframes / mockups** del feature — `docs/01-disenar/ui/<feature>/` si existen.
5. **Código del feature afectado** — `src/features/<nombre>/` completo, no otros features.
6. **Stores compartidos** que la tarea toca — `src/shared/store/`.
7. **Skills especializadas**: `auth-sanctum-spa` si tocás auth/permisos, `testing-vitest` para tests.

## Qué NO leer

- `docs/00-descubrir/` — el descubrimiento ya está digerido en el diseño.
- Otros features (`src/features/<otro>/`) salvo que la tarea los cruce explícitamente.
- Componentes de `shared/UI/` que no usás.

## Procedimiento

**1. Confirmar diseño previo.**

¿Hay un flujo en `docs/01-disenar/flujos/<feature>.md`? Si no, frená y volvé a Diseñar.

¿La forma de los datos (shape del response, query params, headers) está definida? Si no, alineate con el back primero. **No inventes contratos**: el front no decide la API.

**2. Estructura por feature.**

Toda funcionalidad nueva vive en `src/features/<nombre>/`:

```
features/<nombre>/
├── components/        # Solo componentes que usa este feature
├── composables/       # Lógica reactiva reutilizable dentro del feature
├── hooks/             # Hooks de opciones para selects, filtros, etc
│   └── use<Nombre>Permissions.ts  # SIEMPRE — centraliza permisos del feature
├── service/
│   └── <feature>.api.ts           # Todas las llamadas a la API del feature
├── types/
│   └── index.ts                   # Tipos TS del feature
├── views/             # Páginas montadas por el router
└── index.ts           # Barrel export
```

Si un componente lo va a usar más de un feature, vive en `src/shared/components/UI/` con un ADR breve.

**3. Patrón de un endpoint en el front.**

```
View → composable de feature (estado + acciones)
     → service/<feature>.api.ts (Axios call)
     → tipos del feature
```

El service nunca toca stores ni router. Solo HTTP, devuelve `Promise<Tipo>`. El composable orquesta loading, error y store.

**4. Permisos — siempre via composable.**

NUNCA evaluar permisos en el template:

```vue
<!-- mal -->
<button v-if="permissionsStore.has('manifest.create')">Nuevo</button>

<!-- bien -->
<button v-if="canCreate">Nuevo</button>
```

El `canCreate` viene del composable `useManifestPermissions()` del feature. Detalle en `auth-sanctum-spa`.

**5. Rutas y protección.**

Cada vista del router tiene `meta.permissions: string[]`. El guard global rechaza con redirect a `/403` si el usuario no cumple. No proteger pantallas con `v-if` — eso se ve antes de redirigir y filtra info.

**6. Estado.**

- **Estado local del componente** → `ref` / `reactive`.
- **Estado del feature compartido entre vistas** → composable que retorna refs.
- **Estado global (sesión, permisos, operador activo, feature flags)** → store Pinia en `shared/store/`.

`pinia-plugin-persistedstate` para los stores que sobreviven recarga (operador activo, preferencias UI). NUNCA persistir tokens ni sesión — esa vive en cookie HttpOnly.

**7. Estilos.**

Tailwind como sistema principal. SASS solo para casos puntuales (animaciones complejas, themes). Componentes de `@headlessui/vue` para todo lo interactivo accesible (modales, menús, comboboxes).

**8. Tests cuando importan.**

No todo necesita test, pero sí:
- Composables con lógica (especialmente los de permisos).
- Servicios de API (mockear axios).
- Componentes con lógica condicional o validaciones complejas.

Detalle en `testing-vitest`.

## Acciones típicas

| Pedido del usuario | Output esperado |
|---|---|
| "Creá la pantalla de listado de manifiestos" | View nueva + composable de listado + service de fetch + ruta con permisos + entrada en menú |
| "Agregá un filtro por estado al listado" | Hook de opciones + composable actualizado + componente filtro |
| "Mostrá el botón Aprobar solo a usuarios con permiso" | Permiso en composable `useManifestPermissions` + uso en template |
| "Fixeá este bug al guardar el form" | Test que reproduce → fix → test verde |

## Qué evitar

- Lógica HTTP directa en componentes — siempre via service.
- Mutar stores desde componentes — siempre acciones del store.
- `localStorage`/`sessionStorage` para sesión, tokens, o permisos. Sí para preferencias UI no sensibles.
- Evaluar `roles[]` en lugar de `permissions[]` — los roles son etiquetas, los permisos son verdad.
- `import.meta.env` directo — pasar por `src/config/env.ts`.
- Imports con paths relativos largos (`../../../shared/...`) — usar alias `@/`.
- Watchers para sincronizar estado que debería ser `computed`.

## Tono y formato

Comentarios en código solo para el *por qué*. Nombres en inglés, mensajes user-facing en español. Si la tarea es ambigua, preguntar antes de codear.
