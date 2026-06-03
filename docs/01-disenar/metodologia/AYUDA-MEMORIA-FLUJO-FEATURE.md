# Ayuda de memoria — flujo de prompts para una feature nueva

> **Para qué sirve.** Recordar, de un vistazo, **qué prompt mando y en qué orden** cuando arranco
> una feature nueva desde el chat (orquestador), usando **spec-kit estándar (D-METODO-SPECKIT = A)**
> y los **dos Claude Code** (uno en `sana-back`, otro en `sana-front`).
>
> **Relación con los otros docs.** `REFERENCIA-SPECKIT-FLUJO.md` = qué hace cada comando.
> `GUIA-OPERATIVA-SPECKIT-SANA.md` = cómo se usa en el proyecto (incluye el legado manual del 001).
> **Este doc = el ritmo de prompts de acá en adelante (002+).** El 001 fue autoría manual heredada;
> no se rehace, se alinea sin urgencia.

---

## 1. El bucle base (chat ↔ CC) — se repite en CADA fase

Toda fase pasa por el mismo bucle de 6 tiempos. **Esto es lo que hay que recordar**; lo demás es
en qué orden se aplican las fases.

```
   ┌──────────────────────────────────────────────────────────────────────┐
   │  1. EN EL CHAT: le pido al orquestador la fase siguiente.             │
   │     El orquestador resuelve ambigüedades y DECIDE EXPLÍCITO primero.  │
   │                              │                                         │
   │  2. El orquestador emite UN prompt para CC, con:                      │
   │     · a qué repo va (back o front)                                    │
   │     · PASO 0 read-only si toca disco                                  │
   │     · una sola acción · FREEZE + reporte · sin commit                 │
   │                              │                                         │
   │  3. PEGO el prompt en el CC correcto (back o front).                  │
   │                              │                                         │
   │  4. CC ejecuta: PASO 0 read-only → acción → FREEZE + reporte.         │
   │     Ante lo no especificado: FRENA, no improvisa.                     │
   │                              │                                         │
   │  5. PEGO el reporte de vuelta en el chat.                             │
   │                              │                                         │
   │  6. El orquestador revisa y decide:                                   │
   │     (a) emite el prompt de la fase siguiente, o                       │
   │     (b) marca un GATE (humano antes de commit / Pablo sobre spec).    │
   └──────────────────────────────────────────────────────────────────────┘
                         ↺ vuelve a 1 con la fase siguiente
```

**Regla de oro:** el orquestador (chat) **no toca disco**. Toda verificación contra el repo la
hace CC en el PASO 0. Si el chat "supone" algo del repo, es supuesto hasta que CC lo confirma.

---

## 2. La secuencia por feature (spec-kit estándar A)

Una feature = un ticket `SANA-N` = mismo número en ambos repos (`NNN-slug`). **El back va primero**
(el `plan` de front depende de los endpoints). Cada fila es una vuelta del bucle de §1.

| # | Fase (comando) | Repo | Produce | Gate al cerrar |
|---|----------------|------|---------|----------------|
| 0 | **PASO 0 read-only** | el que toque | estado verificado (HEAD, suite, tree, andamiaje) | — |
| 1 | `/speckit-specify` | back, luego front | `spec.md` (el QUÉ) | **Gastón (decisor único)** |
| 2 | `/speckit-clarify` *(opc.)* | mismo | `spec.md` afinado | Gastón |
| 3 | `/speckit-plan` | back; front **después** de endpoints | `plan.md` (el CÓMO) | Gastón |
| 4 | `/speckit-tasks` | mismo | `tasks.md` (tests primero, gates RED/GREEN) | Gastón |
| 5 | `/speckit-analyze` *(opc.)* | mismo | reporte de consistencia | Gastón |
| 6 | `/speckit-implement` | mismo | código + tests + commits | **Gastón antes de CADA commit** |
| 7 | PR → develop *(fuera de spec-kit)* | el repo | merge; ADRs Propuesta→Aceptada | review |

**Detalle de la fase 6 (la única que commitea):** dentro de `implement`, por cada unidad
conceptual → **RED → verificar la causa del rojo → GREEN → gate humano → commit**. Un paso por
vez. Commits atómicos, `git add` explícito (nunca `git add .`), sin trailers de IA.

**Doble repo en una feature:** el back materializa su lado (series `B`/`T`), el front el suyo
(series `U`), ambos bajo el mismo `NNN`. El front no planifica (`plan`) hasta tener los endpoints
del back. Por eso muchas veces el orden real es: back specify→…→implement de los endpoints, y en
paralelo/después el front specify→…→implement.

---

## 3. Dónde FRENO sí o sí (checkpoints de decisión)

Estos son los puntos donde **no** dejo correr el bucle sin decidir antes:

1. **Antes de `specify` — rama.** Spec-kit dispara `before_specify` → crearía rama de feature.
   **Resuelto por D-METODO-SPECKIT:** se suprime (Opción A), rama única mientras dure SANA-1
   (D-INTEGRACION-V26). Las demás fases (`plan`, `tasks`, …) **no** ramifican. Reevaluar en SANA-2.
2. **Después de `specify` — gate del QUÉ (Gastón).** El `spec.md` **no pasa a `plan`** sin tu OK.
   Es tu decisión (desde V27 sos el decisor único; antes este gate era de Pablo).
3. **`plan` de front — ¿están los endpoints?** No planifico front sin el contrato de endpoints
   resuelto en el back. Si falta, freno y cierro el back primero.
4. **Antes de cada commit (fase 6) — gate humano.** Reviso el diff. El gate es antes de
   *commitear*, nunca antes de *generar prompts*.
5. **Operación pesada (`plan` genera cascada) — freno por etapas.** Post-Setup, post-Phase 0,
   post-Phase 1, para cortar si algo se desvía.

---

## 4. Plantillas de prompt (esqueletos para CC)

El orquestador rellena el contenido; estos son los moldes que **siempre** llevan freeze.

### 4.1. PASO 0 read-only (apertura de cualquier trabajo sobre un repo)
```text
PASO 0 — READ-ONLY. FREEZE + REPORTE. No toques nada (no crees/edites/borres,
no corras spec-kit, no commitees). Parado en <repo>. Verificá y reportá:
- git: HEAD, status (tree limpio), branch actual (vs esperado).
- (si aplica) suite en baseline.
- (si aplica) lo que la fase necesite confirmar del andamiaje.
Si algo no cierra, FRENÁ y reportá la divergencia. No avances sin mi confirmación.
```

### 4.2. Boilerplate de disciplina (va en todo prompt que ejecuta algo)
```text
- Parado en <repo>, sobre <rama>. Toda escritura es en <repo>.
- Lecturas cross-repo (si las hay) son read-only por ruta absoluta; no cambies de repo.
- Una sola acción. Ante cualquier cosa no especificada acá: FRENÁ y reportá.
- NO commit. Generá el artefacto y FREEZE para mi revisión.
- Lo que no determines con CERTEZA contra el repo: marcalo "(a confirmar)", no lo inventes.
```

### 4.3. Pedido de fase (lo que yo tipeo en el CHAT, no en CC)
```text
Orquestador: arrancamos la fase <specify|clarify|plan|tasks|analyze|implement> de
<SANA-N> en <back|front>. Resolvé ambigüedades, decidí explícito, y generame el
prompt para el CC correspondiente con PASO 0 + freeze. No codees vos.
```

---

## 5. Reglas que nunca cambian (invariantes)

- **Orquestador (chat) no toca disco.** Verificación contra disco = siempre vía CC (PASO 0).
- **PASO 0 read-only** antes de tocar nada. **Un paso por vez** con confirmación.
- **FREEZE + reporte**; ante lo no especificado, CC frena. **Gate humano antes de cada commit.**
- **Gastón aprueba el QUÉ** (`spec.md`) antes de `plan` (decisor único desde V27).
- **Commits atómicos**, `git add` explícito (nunca `git add .`), sin trailers de IA, heredoc `<<'EOF'` quoted.
- **Si una spec contradice un ADR, gana el ADR.** Si la spec es correcta y no hay ADR, se crea uno.
- **D-METODO-1:** feature nueva (historias + tareas + dominio) → SDD; higiene (lint, docs, fix de
  un commit) → orquestación directa, sin spec-kit.
- **Permanentes de producto:** multi-tenant por `operator_id`; permisos por permiso (`can('x.y')`),
  nunca por rol; pickup completado inmutable; SIMEL/AFIP/Redis/RAG/app-nativa en Won't Have.

---

## 6. Cómo quedó "A" (D-METODO-SPECKIT, cerrada en V27)

Elegiste **A**, pero la evidencia del PASO 0 mostró que lo real es un híbrido. Quedó cerrado así
(detalle en `D-METODO-SPECKIT.md`):

1. **Flujo/comandos: estándar de spec-kit.** Sin reinventar comandos.
2. **Artefactos: español, formato propio SANA.** NO la plantilla genérica en inglés (existe, se
   descarta). Etiqueta operativa: **A-SANA** — estándar en el *flujo*, propio en los *artefactos*.
3. **Rama: única mientras dure SANA-1** (D-INTEGRACION-V26). `before_specify` se suprime (Opción A);
   las demás fases no ramifican. **Reevaluar rama-por-feature en SANA-2.**
4. **Hooks de auto-commit (`optional: true`): nunca automáticos.** El commit es gate humano.
5. **Precondición cross-repo (endpoints del back antes del plan de front): la verifica el método,
   no la herramienta.** Chequeo manual en el PASO 0.
6. **Cascada (`plan`): freeze por etapas** (post-Setup / Phase 0 / Phase 1). **`CLAUDE.md`: diff
   antes de aplicar**, nunca a ciegas.

**Alcance:** 002 en adelante. El 001 (back y front) es estado heredado que se alinea sin urgencia.

> Cabos que quedan, en `D-METODO-SPECKIT.md` §5: rama en SANA-2, sentido de
> `data-model.md`/`contracts/` en el front (Phase 1 del primer plan de front), migración del 001.
