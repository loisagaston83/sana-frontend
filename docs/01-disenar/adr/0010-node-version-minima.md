# ADR-0010: Versión mínima de Node.js = 22.12.0

- **Estado:** Aceptada
- **Fecha:** 2026-05-21
- **Decisores:** Tech Lead (Gastón Loisa)

## Contexto

El stack del front (commits C y C.5) trajo majors recientes del
ecosistema Vue/Vite/Tailwind:

- Vite 8 + Rolldown 1 como bundler nativo
- create-vue 3.22.3 como scaffolder
- @tailwindcss/vite 4 como integración Tailwind

Estos paquetes declaran `engines.node` con un mínimo de
`^20.19.0 || >=22.12.0`. El entorno local de desarrollo arrancó
con Node v22.3.0 (debajo del mínimo de la rama 22.x).

Síntoma observado: durante el primer `npm install` del repo en
sesión 4, npm omitió silenciosamente la instalación del optional
dependency `@rolldown/binding-win32-x64-msvc` (binding nativo de
Rolldown para Windows x64). El install reportó "added 245
packages" sin errores explícitos — solo un warning EBADENGINE
fácil de pasar por alto. Al ejecutar `npm run dev`, Vite falló
con "Cannot find module '@rolldown/binding-win32-x64-msvc'".

Diagnóstico:

- El bug es npm/cli#4828: con Node debajo del engines mínimo,
  npm puede silenciar optional deps de bindings nativos sin
  reportar error claro.
- `--include=optional` no resuelve (es el default).
- `rm -rf node_modules package-lock.json && npm install` tampoco
  resuelve mientras Node esté debajo del mínimo.
- La única solución limpia es alinear el entorno con el engines
  declarado.

El upgrade a Node v22.12.0 resolvió el bug en la sesión 4. Sin
documentar este requisito en el repo, cualquier dev nuevo va a
reproducir el mismo bug al clonar y correr `npm install`.

## Opciones consideradas

**A. Sin pin explícito en el repo**

- Pros: cero archivos extra, devs eligen su Node.
- Contras: el bug que vivimos en sesión 4 se reproduce con cada
  dev nuevo. Deuda silenciosa.

**B. Solo .nvmrc, sin ADR**

- Pros: nvm/fnm/volta lo detectan automáticamente.
- Contras: sin contexto de por qué esa versión. Si alguien lo
  modifica para "actualizar", pierde el racional del pin.

**C. .nvmrc + ADR**

- Pros: tooling automático + documentación del por qué.
- Contras: 2 archivos en lugar de 1.

**D. Pinear también `volta` o `corepack` con package manager**

- Pros: más estricto, force version match.
- Contras: invasivo, asume tooling adicional en el entorno del
  dev. Diferido a futuro si aparece el problema.

## Decisión

Pinear **Node >=22.12.0** como requisito mínimo para
desarrollo local del front. Materialización en el repo:

- `.nvmrc` en raíz con `22.12.0` (versión exacta para
  switchers).
- Este ADR documentando la decisión y el bug que la motivó.

El `engines.node` del `package.json` (heredado del scaffolder)
ya declara `^20.19.0 || >=22.12.0`. Este ADR refuerza la rama
22.x como la oficialmente soportada — la rama 20 LTS no se
descarta pero no se prueba sistemáticamente en este proyecto.

## Consecuencias

Positivas:

- Devs con nvm/fnm/volta switchean automáticamente al entrar al
  directorio.
- El bug del binding nativo de Rolldown no se reproduce en
  onboardings nuevos.
- ADR sirve como referencia si en el futuro hay que actualizar
  la versión.

Trade-off:

- Devs sin nvm/fnm/volta tienen que upgradear Node manualmente.
  El `.nvmrc` no se aplica solo.
- La versión pineada (22.12.0) va a quedar desactualizada en
  meses. Plan: revisar cada 6-12 meses y bumpear al LTS vigente
  si no rompe nada.

Acciones:

- Documentar el setup de Node en `docs/02-ejecutar/setup-local.md`
  cuando ese archivo exista (TODO sesión 5+).
- Cuando se defina el modelo de despliegue de producción
  (bloqueado por P2), revisar este ADR. La versión de Node de
  prod puede ser distinta a la de desarrollo si el target de
  hosting lo requiere.
- Si el equipo crece a 3+ devs y aparecen reportes de bugs por
  desalineación de Node, evaluar opción D (volta/corepack).

## Referencias

- ADR-0001 (stack tecnológico)
- Commit C.5 (94b61bb) — donde se reveló el bug
- npm/cli issue #4828
- Sesión 4, 2026-05-21
- `package.json > engines`
