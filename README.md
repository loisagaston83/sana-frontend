# SANA — Frontend

SPA Vue 3 + TypeScript de la plataforma SANA.

## Stack

Vue 3 · TypeScript · Vite · Pinia · Tailwind CSS 4 · Axios · Vitest · Bitbucket Pipelines · Node >=22.12.0.

Ver `CLAUDE.md` para contexto completo y `docs/01-disenar/adr/0001-stack.md` para la justificación.

## Cómo arrancar (cuando exista el código)

```bash
npm install
cp .env.example .env
npm run dev
```

(Por ahora este repo es el **andamio metodológico**: no contiene aún la app Vue inicializada. Para crear la app, ejecutar `npm create vue@latest .` dentro de la carpeta.)

## Documentación

- `CLAUDE.md` — contexto para trabajar con IA en este repo.
- `docs/README.md` — navegación de la documentación DDE.
- `docs/00-descubrir/` — problema, supuestos, riesgos (compartido con el back).
- `docs/01-disenar/adr/` — decisiones técnicas (compartidas con el back; los ADRs son del proyecto, no del repo).
- `.claude/skills/` — skills activables por la IA.

## Convenciones

- Estructura por features en `src/features/<nombre>/`.
- Permisos siempre via composable, nunca evaluados en template.
- Ver `CLAUDE.md` y skill `ejecutar-front`.

## Tests

```bash
npm run test:unit
npm run type-check
npm run lint
```

Ver skill `testing-vitest` para patrones específicos.
