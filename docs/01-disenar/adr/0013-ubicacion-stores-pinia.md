# ADR-0013: Ubicación de stores Pinia — shared vs feature-scoped

- **Estado:** Aceptada
- **Fecha:** 2026-05-22
- **Decisores:** Dev Senior

## Contexto

El front utiliza Pinia 3 como gestor de estado (decisión registrada
en ADR-0001). El bootstrap Vue introdujo dos stores con criterios
de ubicación divergentes:

- `useOperatorStore` en `src/stores/operatorStore.ts` (raíz)
- `useAuthStore` en `src/features/auth/stores/useAuthStore.ts`
  (feature-scoped)

El skill `auth-sanctum-spa` prescribe una tercera convención:
`src/shared/store/<name>.ts` (singular, sin sufijo `Store`).

El Artículo II de la constitución ("Estructura por features")
indica que "compartido en `src/shared/`" pero sólo ejemplifica
componentes, sin pronunciarse sobre stores. El Artículo VI
("Operador activo") describe la función del `operatorStore` pero
no su ubicación física.

El proyecto va a sumar dos stores adicionales en SANA-1
(`useUserStore`, `usePermissionsStore`) que requieren convención
clara antes de crearse, para evitar drift arquitectónico
silencioso.

## Opciones consideradas

### Opción 1 — `src/shared/stores/` para cross-cutting + `features/<f>/stores/` para feature-scoped

Mover `operatorStore` a `src/shared/stores/`. Mantener `useAuthStore`
en su feature. Los futuros `userStore` y `permissionsStore` van a
`src/shared/stores/`.

Costo de refactor: 1 archivo movido + 1 import actualizado en
`src/api/client.ts` + eliminación de carpeta `src/stores/` vacía.
Skill `auth-sanctum-spa` requiere actualización de 4-6 líneas.

### Opción 2 — Status quo (`src/stores/` para cross-cutting)

Mantener `operatorStore` en `src/stores/`. Crear futuros stores
compartidos allí. Actualizar el skill para reflejar la práctica.

Costo: 0 cambios en código. Skill requiere 4-6 líneas de
actualización.

### Opción 3 — Todos los stores en `src/stores/` (sin feature-scoped)

Mover `useAuthStore` a `src/stores/`. Eliminar el patrón
feature-scoped para stores.

Costo: 1 archivo movido. Pero rompe el Artículo II ("Todo código
nuevo en `src/features/<f>/`") y concentra todos los stores en
raíz, lo cual escala mal cuando haya 10+ features.

## Decisión

Se adopta la **Opción 1**.

### Regla 1 — Feature-scoped (default para stores de feature)

Un store cuyo lifecycle, mutación y consumo principal están atados
a una feature única vive en `src/features/<feature>/stores/<name>Store.ts`.

Ejemplo: `useAuthStore` en `src/features/auth/stores/useAuthStore.ts`
porque su lifecycle (login, logout, fetchUser) está acoplado al
flow de autenticación, no a otra feature.

### Regla 2 — Cross-cutting (default para stores compartidos)

Un store consumido por dos o más de los siguientes contextos vive
en `src/shared/stores/<name>Store.ts`:

- Infraestructura del framework (interceptor HTTP, router guards,
  main entry, plugins).
- Más de una feature del directorio `src/features/`.
- Servicios transversales del framework (theme, locale, layout).

### Convenciones de naming

- Carpeta `stores/` en **plural**, alineada con la convención
  implícita del proyecto (`api/`, `assets/`, `features/`, `views/`).
- Archivo con sufijo `Store.ts` (`operatorStore.ts`, no
  `operator.ts`). Permite distinguir stores de composables,
  services o types en imports.
- Identificador interno del store (string del `defineStore`) en
  **singular sin sufijo**: `defineStore('operator', ...)`.

### Caveat — Single cross-cutting consumer

Un único consumer cross-cutting (por ejemplo, el interceptor HTTP
que ya consume el `operatorStore`) NO fuerza la migración a
`src/shared/stores/` si el lifecycle del store sigue atado a la
feature. La migración se justifica con **dos o más consumers
cross-cutting** o cuando aparece un consumer de otra feature.

Razón: prevenir migraciones prematuras. Acoplar código de feature
con stores movidos al primer signo de uso externo es antipatrón.
El threshold de 2+ consumers indica patrón repetido, no caso
aislado.

### Excepciones documentables

- Lifecycle 100% atado a feature pero leído cross-feature: queda
  en la feature, con razón documentada en JSDoc del store.
- Stores transversales del framework (theme, locale, layout):
  siempre `src/shared/stores/`, sin excepciones.

### Aplicación al estado actual del repo

| Store              | Ubicación actual            | Regla aplicable                                                               | Ubicación final                                          |
| ------------------ | --------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------- |
| `useOperatorStore` | `src/stores/`               | Regla 2 (consumido por `client.ts` infra + futura UI cross-feature en SANA-1) | `src/shared/stores/operatorStore.ts`                     |
| `useAuthStore`     | `src/features/auth/stores/` | Regla 1 + Caveat (consumer cross-cutting único previsto: interceptor 401)     | `src/features/auth/stores/useAuthStore.ts` (sin cambios) |

### Stores planificados en SANA-1

| Store                 | Justificación                                                                     | Ubicación prescripta                    |
| --------------------- | --------------------------------------------------------------------------------- | --------------------------------------- |
| `useUserStore`        | Hidratado desde `/api/auth/me` (infraestructura), leído en múltiples features     | `src/shared/stores/userStore.ts`        |
| `usePermissionsStore` | Leído por composables `use<Feature>Permissions` de todas las features para gating | `src/shared/stores/permissionsStore.ts` |

## Consecuencias

### Positivas

- Convención clara para los próximos N stores del proyecto.
- Alineación con el texto literal del Artículo II ("compartido en
  `src/shared/`").
- Naming consistente con la convención implícita del proyecto
  (plural + sufijo `Store`).
- Resuelve la divergencia entre el skill prescriptivo y el código
  actual con criterio explícito.

### Negativas

- Costo de refactor inmediato: 1 archivo movido, 1 import
  actualizado, 1 carpeta eliminada (`src/stores/`).
- El skill `auth-sanctum-spa` requiere actualización (4-6 líneas)
  en un commit posterior.

### Neutrales

- E.2 (commit `5e4fbd3`) queda con código que va a ser refactoreado
  inmediatamente en el commit siguiente. Aceptable: el bootstrap
  Vue se cerró 9/9 sin discusión abierta, y el ADR resuelve la
  convención para el resto del proyecto.

### Deuda detectada (no resuelta por este ADR)

El Artículo II de la constitución debería incorporar el criterio
de placement de stores en una próxima revisión. Hoy sólo
ejemplifica componentes. Sin esa actualización, devs nuevos pueden
leer la constitución y no encontrar la regla, forzando lectura del
ADR-0013. La constitución debería ser auto-suficiente para regla
normativa básica.

## Referencias

- ADR-0001: Stack tecnológico (decisión de Pinia 3).
- ADR-0002: Auth Sanctum cookie-based + Spatie.
- ADR-0003: Multi-tenant a nivel Operador.
- Constitución del front, Artículo II (estructura por features) y
  Artículo VI (operador activo).
- Skill `auth-sanctum-spa` (a actualizar en commit posterior a
  este ADR para alinear paths prescriptivos).
- Pinia docs: https://pinia.vuejs.org/core-concepts/ (no prescribe
  ubicación fija).
- Scaffold `create-vue` (genera `src/stores/` por default).
