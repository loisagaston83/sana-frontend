# ADR-0012: Stack de linting — ESLint 9 flat + Prettier

- **Estado:** Aceptada
- **Fecha:** 2026-05-22
- **Decisores:** Dev Senior

## Contexto

El bootstrap Vue del front (commit C, V4 sección 2.3) se inicializó
deliberadamente sin ESLint default del scaffold. La decisión se difirió
al commit D.5 con la idea de configurar el stack de linting con criterio
propio en vez de aceptar el default genérico de create-vue.

Restricciones y reglas previas que aplican:

- **CLAUDE.md L16** declara `Linting: ESLint` como parte del stack del
  repo, pero sin especificar versión, plugins ni configuración.
- **CLAUDE.md L130** establece "No agregar dependencias sin ADR". Este
  ADR formaliza la elección concreta antes del install.
- **Constitución del front, sección VII (Tests)** declara tests
  obligatorios pero no impone umbral de coverage explícito.
  Path real: `.specify/memory/constitution.md`.
- **Constitución del front, sección VIII (Convenciones)** fija reglas
  no negociables que el lint debe ayudar a sostener: composables sobre
  permisos, no localStorage para sesión, acceso a env vía
  `src/config/env.ts` con validación.
- **ADR-0010 (Node mínimo)** pinea Node `>=22.12.0`. Esto restringe
  qué versión de ESLint se puede usar sin friction (ver Opciones).

Estado del stack al momento de este ADR:

- Vue 3.5+, TypeScript ~6.0.0, Vite 8, Vitest 4, Vue Router 5,
  Pinia 3, Tailwind 4, Valibot 1.4.0.
- Node 22.12.0 activo, pineado en `.nvmrc`.

No hay archivos `eslint.config.*`, `.prettierrc.*`, ni
`.prettierignore` previos. Los scripts `lint` y `format` no existen
en `package.json`.

## Opciones consideradas

**Opción A — ESLint 9 flat + typescript-eslint 8 + eslint-plugin-vue
10 + Prettier 3 con configs `@vue/eslint-config-*`.**

Stack estable, compatible con peer-deps validados pre-install.
ESLint 9 soporta flat config nativamente (default desde 9.0).
`@vue/eslint-config-typescript` 14.7 trae `typescript-eslint` como
dep directa; declararlo explícitamente en `devDependencies` lo hace
intencional y permite consumirlo desde la config sin acoplarse al
config de Vue.

**Opción B — ESLint 10 + mismo stack de plugins.**

Rechazada. ESLint 10 declara `engines.node` con rama 22 a partir de
22.13.0. El repo está en 22.12.0 por ADR-0010. Instalar ESLint 10
genera EBADENGINE error, no warning. La alternativa sería bumpear
Node, pero ese cambio tiene su propia sesión coordinada con `.nvmrc`,
setup-local y CLAUDE.md (deuda V5 §6.1). Mezclar bump de Node con
configuración de linting viola "granularidad > velocidad".

**Opción C — Biome u oxlint como reemplazo unificado.**

Rechazada. Ambos son linters/formatters modernos en Rust con
performance superior a ESLint+Prettier. Pero al cierre de mayo 2026
no hay equivalente maduro de `eslint-plugin-vue` para parsear `.vue`
SFC en ninguno de los dos. Volver a evaluar cuando el ecosistema
madure.

**Opción D — Solo Prettier sin ESLint.**

Rechazada. CLAUDE.md L16 declara ESLint como parte del stack. Hay
reglas de calidad de código TypeScript y Vue (uso de `any`,
unused-vars, `vue/multi-word-component-names`, etc.) que no son
detectables solo con un formateador.

## Decisión

Adoptar Opción A. Detalles:

1. **Versiones pineadas** (todas en `devDependencies`):
   - `eslint@9.39.4`
   - `@eslint/js@9.39.4`
   - `typescript-eslint@8.59.4`
   - `eslint-plugin-vue@10.9.1`
   - `@vue/eslint-config-typescript@14.7.0`
   - `@vue/eslint-config-prettier@10.2.0`
   - `prettier@3.8.3`
   - `globals@17.6.0`
   - `jiti@2.7.0`

2. **`eslint.config.ts`** (TypeScript, no JS) como formato de config.
   Coherente con el stack TS-first del repo. `tsconfig.node.json` ya
   tenía `eslint.config.*` pre-cableado en `include`. `jiti` se carga
   automáticamente por ESLint cuando detecta config `.ts`.

3. **Orden de configs en el array**:
   `js.configs.recommended` → `...tseslint.configs.recommended` →
   `...vue.configs['flat/recommended']` → `...vueTsConfig()` →
   `language-options` → `vuePrettierConfig`.
   Prettier va último para desactivar reglas estilísticas de los
   configs previos que chocarían con el formateador.

4. **`typescript-eslint` declarado explícitamente** en devDeps a pesar
   de llegar transitivamente vía `@vue/eslint-config-typescript`.
   Razón: explicitud sobre acoplamiento implícito. Si el config de
   Vue cambia su dep interna, nuestra versión sigue siendo la
   referencia.

5. **Prettier desacoplado de ESLint**. Corre como script separado
   (`format` / `format:check`). Se rechaza `eslint-plugin-prettier`
   por overhead en cada ejecución de lint y ruido en el output.
   `@vue/eslint-config-prettier` solo desactiva reglas conflictivas;
   no corre Prettier dentro de ESLint.

6. **Sin `eslint-plugin-vuejs-accessibility`**. Diferido. No hay views
   con interacción real todavía (solo `HomeView.vue` placeholder).
   Activarlo sobre código sintético no produce señal útil.
   Candidato a próximo ADR libre cuando haya 3+ views con interacción.

7. **Sin `.editorconfig`, sin Husky, sin lint-staged**. Fuera de scope.
   Lint-staged sin remote configurado (P2 bloqueado por Pablo) es
   prematuro.

8. **Sin umbral de coverage en Vitest**. La constitución sección VII
   pide "tests obligatorios" sin imponer métrica. Pinear un umbral
   arbitrario sin código real produciría deuda artificial: si se
   pone 80%, cualquier feature nueva sin tests rompe build; si se
   pone 0%, el umbral es decorativo. La métrica se decide cuando
   haya feature real con tests (probablemente SANA-1).

9. **Scripts en `package.json`**:
   - `lint`: `eslint . --fix` (uso humano cotidiano).
   - `lint:check`: `eslint .` (CI futuro, no modifica archivos).
   - `format`: `prettier --write "src/**/*.{ts,vue,json,md}" "*.{ts,json,md}"`.
   - `format:check`: `prettier --check "src/**/*.{ts,vue,json,md}" "*.{ts,json,md}"`.

10. **Configuración de Prettier** en `.prettierrc.json`:
    - `semi: false`, `singleQuote: true`, `trailingComma: all`,
      `printWidth: 100`, `tabWidth: 2`, `endOfLine: lf`,
      `vueIndentScriptAndStyle: false`.
    - Coherente con convención del ecosistema Vue moderno y con el
      `.gitattributes` futuro (deuda V5 §6.2).

11. **`CLAUDE.md` y otros markdown trackeados quedan dentro del scope
    de Prettier**. Excepciones puntuales se manejan con
    `<!-- prettier-ignore -->` antes del bloque a preservar, no con
    exclusión global del archivo.

## Consecuencias

**Positivas:**

- Stack tipado y validado contra peer-deps reales del repo (research
  pre-install).
- `npm run lint` con auto-fix reduce fricción cotidiana.
- `@vue/eslint-config-prettier` al final del array evita reglas
  duplicadas o conflictivas.
- `format:check` y `lint:check` en exit 0 establecen baseline limpia
  para CI futuro.
- Config tipada en TS catchea errores en edit-time (gain real al
  sumar plugins o reglas específicas en sesiones futuras).

**Negativas / riesgos:**

- `typescript-eslint@8.59.4` declara peer `typescript: >=4.8.4 <6.1.0`.
  El repo en `~6.0.0` cumple en el borde superior del rango. Si TS
  publica 6.1.x antes de que `typescript-eslint` refresque su upper
  bound, y el repo absorbe el bump (por error de cambiar `~` a `^`),
  el peer rompe. Mitigación: mantener pin `~6.0.0` en `package.json`
  (ya está así).
- `npm install` emite 2 warnings EBADENGINE (no errores):
  `jsdom@29.x` (transitiva de Vitest, deuda V5 §6.1) y
  `eslint-visitor-keys@5.x` (transitiva de `typescript-eslint`,
  alineada al engines de ESLint 10). Ambas son librerías JS-puro sin
  requisitos reales de runtime sobre Node 22.13; corren bien en
  22.12. Ambas se resuelven simultáneamente cuando se ejecute el
  bump de Node pendiente. No bloquean install, lint ni build.
- `jiti` agrega ~50-100ms al cold start del lint. Despreciable en CLI
  (no usamos editor lint server por ahora).
- ~50-70 MB sumados a `node_modules` (transitivas incluidas).
- Drift de EOL en Windows: Prettier escribe LF (por `endOfLine: lf`)
  pero Git en Windows con `core.autocrlf=true` muestra warnings al
  stagear. Se resuelve con `.gitattributes` (deuda V5 §6.2, prioridad
  elevada a media tras este ADR porque la falta del archivo va a
  generar fricciones repetidas en CI futuro).

**Diferido:**

- A11y rules (`eslint-plugin-vuejs-accessibility`): candidato a
  próximo ADR libre cuando haya 3+ views con interacción real.
- Umbral de coverage en Vitest: decidir con feature real (SANA-1).
- Husky + lint-staged: decidir cuando haya remote configurado
  (bloqueado por P2 de Pablo).
- Bump de Node a 22.13.x (deuda V5 §6.1): cierra ambos warnings
  EBADENGINE acumulados. Sin urgencia.
- ESLint 10: revaluar tras el bump de Node.

## Referencias

- ADR-0010 (Node versión mínima) — restringe ESLint 9 vs 10.
- ADR-0011 (validación env con Valibot) — patrón de ADR del front
  replicado en este.
- CLAUDE.md L16 (stack), L130 (no deps sin ADR).
- Constitución del front, secciones VII (Tests) y VIII (Convenciones).
  Path real: `.specify/memory/constitution.md`.
- Auditoría de la constitución (sesión 6) — confirmó path real y
  resolución 1:1 de citas. Vive en el Project de Claude.ai.
- Research peer-deps pre-D.5 — validó compatibilidad de las 9
  versiones contra el stack real. Transcripción quedará en
  `CONTEXTO-SESION-GASTON-V6.md` al cierre.
- V4 sección 2.3 — decisión histórica de optar out de ESLint default
  del scaffold.
- V5 sección 6.1 — deuda EBADENGINE de jsdom (ahora ampliada a 2
  warnings).
- V5 sección 6.2 — deuda `.gitattributes` (prioridad elevada).
