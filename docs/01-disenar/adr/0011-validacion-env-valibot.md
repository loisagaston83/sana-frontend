# ADR-0011: Validación de variables de entorno con Valibot

- **Estado:** Aceptada
- **Fecha:** 2026-05-22
- **Decisores:** Dev Senior

## Contexto

El front necesita un punto único de acceso a variables de entorno con
validación runtime fail-fast (regla CLAUDE.md L130: "No usar
import.meta.env directo — pasar siempre por src/config/env.ts con
validación de Zod o equivalente"). Hoy hay 4 variables: dos required
(`VITE_API_BASE_URL`, `VITE_APP_DOMAIN`) y dos optional con default
(`VITE_APP_NAME`, `VITE_APP_VERSION`).

El alcance del MVP incluirá próximamente validación de payloads de API
(commit E.1 — cliente Axios), datos persistidos en localStorage
(commit E.2 — stores Pinia con persistedstate), formularios de Auth
(SANA-1) y formularios de dominio (Pickup, Generator, etc.). La librería
elegida acá se va a reusar en todos esos casos.

## Opciones consideradas

**A. Valibot.** Lib moderna de schema validation, modular, tree-shakeable,
bundle ~1-3 KB en uso típico. API basada en funciones componibles
(`v.pipe(v.string(), v.url())`). Estable desde 2023, sin dependencias.

**B. Zod.** Estándar de facto, ~14 KB minified. API basada en métodos
encadenados (`z.string().url()`). Ecosistema más grande (TanStack,
drizzle, tRPC, OpenAPI generators).

**C. Validación manual.** Sin lib, ~10 líneas de TS para 4 variables.
Zero deps. Escala mal cuando entran payloads de API y forms anidados.

## Decisión

**Opción A — Valibot 1.4.0**.

Razones:

- Bundle ~10x más chico que Zod para el uso proyectado (env + payloads +
  forms). En un SPA, el bundle impacta el TTI directamente.
- Tree-shaking real por API funcional. Solo se incluye lo que se usa.
- API equivalente a Zod en capacidad para el alcance del MVP. No hay
  feature de Zod necesaria que Valibot no tenga.
- Ecosistema de Zod es relevante para integraciones específicas
  (codegen desde OpenAPI, etc.), pero SANA front no tiene esas
  integraciones planificadas en el MVP.

## Consecuencias

- Toda validación de schemas (env, payloads, forms, persistencia) usa
  Valibot. No se mezclan libs.
- El consumidor del módulo `env.ts` recibe un objeto fuertemente tipado
  con `InferOutput`. Sin duplicación de tipos.
- Validación corre en module load (fail-fast). Si `.env` está mal, la
  app no arranca; el error se ve antes de cualquier interacción.
- Costo de bundle: +1.5-3 KB minified estimado para el uso inicial.
  Crece sub-lineal con más schemas (tree-shaking).
- Si en fase 2 entra una integración que requiere Zod (improbable pero
  posible — por ejemplo codegen específico), se evalúa el costo de
  migración o coexistencia en un ADR nuevo.

## Referencias

- CLAUDE.md L130 (regla de validación de env).
- Constitución sección VIII (variables de entorno).
- ADR-0002 (Sanctum cookie-based — define contrato lógico de comunicación,
  no naming de env).
- Documentación: https://valibot.dev
