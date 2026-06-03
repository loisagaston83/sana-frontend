# Guía operativa — spec-kit en `sana-gaston`

> **Qué es esto.** Cómo se usa spec-kit **en este proyecto concreto**: el flujo por
> funcionalidad, cómo se agrupan las specs, el método canónico de creación (verificado
> contra disco), y el reparto de trabajo entre el orquestador (este chat) y Claude Code (CC).
>
> **Qué NO es.** No es el mapa genérico de comandos — eso está en `REFERENCIA-SPECKIT-FLUJO.md`.
> Esta guía asume ese mapa y agrega las decisiones específicas de `sana-gaston`.
>
> **Base.** Verificado contra disco en la investigación read-only de la sesión V27
> (HEAD `sana-back` `cd0085b`, `sana-front` `499e6ea`). Donde algo no se pudo confirmar,
> está marcado **(a confirmar)**.

---

## 1. Las dos capas (no confundir)

```
DDE   = Descubrir → Diseñar → Ejecutar        (método global, plano de fases)
                                  └── spec-kit  (maquinaria DENTRO de Ejecutar)
```

- Una feature del **MoSCoW** se trabaja con spec-kit, **una feature = un ticket Jira `SANA-N`**.
- **Regla de precedencia:** si una spec contradice un ADR, **gana el ADR**. Si la spec es
  correcta y no hay ADR, se crea uno nuevo.
- **Nomenclatura: GUION.** Los comandos invocables son `speckit-specify`, `speckit-plan`, etc.
  (confirmado en `.claude/skills/` y `claude.manifest.json` de ambos repos). El **punto**
  (`speckit.specify`) aparece solo como `id` de step en `workflows/speckit/workflow.yml` —
  es un identificador de orquestación interno, **no** el artefacto invocable. **El repo manda, y el repo dice guion.**

---

## 2. Cómo se agrupan las specs

### 2.1. Una spec por feature MoSCoW, numerada y espejada entre repos

Cada feature vive en `.specify/specs/<NNN>-<slug>/` y contiene `spec.md`, luego `plan.md`,
`tasks.md` y opcionalmente `data-model.md`. El **mismo número `NNN` se repite en ambos repos**
para la misma feature (convención same-number cross-repo). El `NNN` mapea 1:1 al ticket `SANA-N`.

| `NNN` | Feature | Ticket | Back | Front |
|-------|---------|--------|------|-------|
| 001 | Auth + multi-tenant + CRUDs base | SANA-1 | `001-auth-multi-tenant` (poblada) | **a crear ahora** (mismo slug) |
| 002 | Entidades core (Generator, Driver, Vehicle, Plant) | SANA-2 | dir vacío (`.gitkeep`) | — |
| 003 | Planificación de rutas (RouteTemplate, Route, PickupRequest) | SANA-3 | dir vacío | — |
| 004 | PWA Recolector — Pickup con troquel digital | SANA-4 | dir vacío | dir vacío |
| 005 | Recepción en planta (Reception, reconciliación) | SANA-5 | dir vacío | — |
| 006 | Facturación contractual (Contract, ContractTariff, Invoice) | SANA-6 | dir vacío | — |
| 007 | Reportes mensuales PDF + portal del Generador | SANA-7 | dir vacío | dir vacío |

**Cómo leer la tabla.** Los dirs vacíos (solo `.gitkeep`) son el **esqueleto del roadmap**,
sembrado a mano. El **contenido** de una feature se genera con la skill cuando le llega el turno.
Hoy solo **001 del back** está poblada; el resto son placeholders. El front tiene placeholders
de 004 y 007 (las features con contraparte de front), y vamos a materializar **001** ahora.

### 2.2. Dentro de una feature: unidades, no sub-specs

Una feature **NO** se parte en varias specs. Se parte en **unidades de trabajo internas**
que comparten la misma `spec.md`:

- **Back** de la feature 001 → series `B0`, `B1`, tareas `T00–T11`.
- **Front** de la feature 001 → unidades `U1–U7`.

Todas cuelgan de **una sola spec, `001-auth-multi-tenant`**, en cada repo. `U2–U7` no son
specs nuevas: son las unidades de front de la feature 001.

```
SANA-1 (feature 001)
├── back  (sana-back/.specify/specs/001-auth-multi-tenant/)
│     └── B0, B1, T00–T11
└── front (sana-front/.specify/specs/001-auth-multi-tenant/)   ← a crear
      └── U1 (hecho), U2–U7 (scope de la spec a crear)
```

### 2.3. Series que cuelgan de una unidad

El contenido real del **Administrativo** (los 11 CRUDs P1) es una **serie aparte que cuelga
de U7**. Queda **fuera del scope** de la spec 001 de front que creamos ahora (que cubre U2–U7,
la fundación). Si esa serie lleva spec propia o se anexa a 001 es una **decisión abierta (a
confirmar)** — se define cuando lleguemos a ese frente, no ahora.

---

## 3. Método canónico de creación (verificado contra disco)

La investigación read-only (V27, FASE 1+2) confirmó **cómo se sembró el back**, y esa es la vía
a replicar. El resultado importante: **la creación de specs en este proyecto es autoría manual**,
no "correr la skill". La skill `speckit-specify` no aporta nada usable acá — su hook ramifica y
su plantilla está en inglés (ver abajo). Cuatro hechos que lo fijan:

1. **`create-new-feature.sh` crudo es incompatible con el proyecto.** Por defecto hace
   `git checkout -b <NNN>-<slug>` (crea rama nueva) y escribe en `<repo>/specs/` (**sin punto**).
   Pero el registro real vive en `<repo>/.specify/specs/` (**con punto**) y `<repo>/specs/`
   **no existe** en el back. ⇒ el script crudo nunca corrió para sembrar.
2. **El hook `before_specify` es MANDATORIO y ramificaría.** En `extensions.yml`,
   `before_specify` está `enabled: true, optional: false` → invocar la skill dispararía
   `speckit-git-feature` → `git checkout -b`. **Se suprime** ejecutando los pasos de autoría
   *sin* invocar ese hook (Opción A: el ejecutor —CC— simplemente no corre el comando de rama).
   Cero mutación del andamiaje. Alternativa quirúrgica: `enabled: false` temporal (Opción B).
3. **La plantilla del spec-kit es genérica en inglés — NO se usa.** `spec-template.md` (idéntica
   en ambos repos) trae `# Feature Specification`, User Scenarios, P1/P2. El `spec.md` del back
   **se autoró a mano** en formato SANA (español). Para espejarlo, se autorea a mano, no se copia
   la plantilla.
4. **El registro de workflows es independiente.** `workflow-registry.json` indexa *workflows
   instalados* (solo `speckit`), **no** specs. Materializar una spec **no lo toca**. El puntero
   de feature activa se persiste en `.specify/feature.json` (se escribe a mano al crear el dir).

### Receta para crear una spec en este proyecto

```
método:    autoría MANUAL en formato SANA (la skill no aporta: hook ramifica + plantilla en inglés)
parado en: el repo correcto, sobre feature/SANA-1-auth-multi-tenant
ubicación: .specify/specs/<NNN>-<slug>/   ← con punto, espejando el back
rama:      NO disparar before_specify (Opción A: no correr speckit-git-feature)  ← D-INTEGRACION-V26
registro:  NO tocar workflow-registry.json (es independiente)
puntero:   escribir .specify/feature.json → {"feature_directory": ".specify/specs/<NNN>-<slug>"}
formato:   propio SANA (español: H1 "# Spec — SANA-N: <feature>" → ## Metadata (tabla Campo|Valor)
           → ## 1. Resumen ejecutivo), NO la plantilla genérica en inglés del spec-kit
```

> **Ojo a la divergencia documentada.** `extensions.yml` configura `before_specify` para
> *crear la rama de feature*. Eso es el comportamiento estándar de spec-kit y **lo suprimimos
> a propósito** para SANA-1 (rama única, D-INTEGRACION-V26). No es un bug: es una decisión
> de integración. Cuando SANA-1 cierre y arranque SANA-2, reevaluar si se vuelve al branching
> por feature o se sigue acumulando.

---

## 4. El flujo por funcionalidad (orden y gates)

```
(una vez por proyecto)  /speckit-constitution      → .specify/memory/constitution.md
                                                       [ya existe en ambos repos: NO reinicializar]
┌── por cada feature SANA-N ──────────────────────────────────────────────────┐
│  /speckit-specify   → spec.md (QUÉ, agnóstico de tech)                       │
│       │                                                                       │
│       ▼  ┌───────────────────────────────────────────────────────┐          │
│       │  │  GATE DEL QUÉ — Gastón (decisor único)                  │          │
│       │  │  La spec NO pasa a plan sin su OK.                      │          │
│       │  └───────────────────────────────────────────────────────┘          │
│  /speckit-clarify   → resuelve ambigüedad antes de planificar (opcional)     │
│  /speckit-plan      → plan.md (CÓMO, con el stack del repo)                   │
│  /speckit-tasks     → tasks.md (tests como tareas previas + gates RED/GREEN)  │
│  /speckit-analyze   → valida consistencia spec↔plan↔tasks (opcional)         │
│  /speckit-implement → ejecuta TDD, commit por tarea                          │
└──────────────────────────────────────────────────────────────────────────────┘
                                  │
(fuera de spec-kit)  PR a develop → review → merge → CI/CD → demo
                     [PR POSPUESTO hasta cerrar SANA-1 entero — D-INTEGRACION-V26;
                      el merge es lo que pasa los ADR de Propuesta a Aceptada]
```

### Dónde están los gates

| Gate | Cuándo | Quién | Regla |
|------|--------|-------|-------|
| **Del QUÉ** | sobre `spec.md`, antes de `plan` | Gastón (decisor único) | El QUÉ no se planifica sin su OK. (Histórico: era de Pablo; desde V27, Gastón.) |
| **Humano (vos)** | antes de **cada commit** | orquestador | Nunca antes de *generar* prompts; sí antes de *commitear* código. |
| **TDD interno** | dentro de `implement` | CC, paso a paso | RED → verificar causa del rojo → GREEN → gate humano → commit. Una unidad conceptual por vez. |

### Cuándo NO usar spec-kit (D-METODO-1)

- **Feature nueva** (historias, varias tareas, dominio) → **SDD** (spec-kit completo).
- **Higiene** (housekeeping, lint, docs, fix de un commit) → **orquestación directa**, sin spec-kit.
- **Regla de corte:** ¿hay tests de feature + ADR de por medio? → SDD. Si no → directo.
- *Ejemplo en vivo:* B1 (`/me`) se hizo por orquestación directa, huérfano de `tasks.md` a
  propósito (D-B1-HUERFANO), porque era parte de una feature ya especificada y no ameritaba
  su propio ciclo SDD.

---

## 5. Reparto: este chat (orquestador) vs Claude Code (ejecutor)

| | **Orquestador (este chat, Claude.ai)** | **Claude Code (CC)** |
|---|---|---|
| **Acceso a repos** | **NO** tiene disco. Solo docs de contexto. | **SÍ** — lee/escribe el repo en `C:/.../sana-gaston/`. |
| **Verificación contra disco** | No puede; **delega** en CC vía PASO 0. | Hace el PASO 0 read-only (freeze + reporte). |
| **Rol** | Resuelve ambigüedades, **decide explícito**, genera prompts. | Ejecuta **un paso por vez**, con confirmación. |
| **Antes de tocar nada** | — | **PASO 0 read-only** siempre: freeze + reporte. |
| **Frente a lo no especificado** | Lo decide antes de pasar instrucciones. | **Freeze + reporta**, no improvisa. |

### Disciplina permanente de CC

- **PASO 0 read-only** (freeze + reporte) antes de tocar nada.
- **Un paso por vez** con confirmación; no encadena fases pesadas sin freno.
- Commits **atómicos** por unidad conceptual; `git add` **explícito** (nunca `git add .`);
  **sin trailers de IA**; heredoc `<<'EOF'` quoted.
- Side-effects de andamiaje (helpers de test) en el **mismo** commit que los necesita.
- Diff por criticidad: guardrails de auth/tenancy → diff mínimo + gate reforzado;
  código rutinario → normal.

---

## 6. Especificidades back vs front

- **`plan` de front exige los endpoints primero.** No se planifica el front de una feature
  sin el plan-backend (los endpoints) resueltos. Para SANA-1 esto ya se cumple: el contrato de
  identidad (`GET /me`, `GET /me/context`) está cerrado.
- **Offline-first solo en la vista del Recolector** (PWA). El resto del front es online.
- **Permisos siempre por permiso** (`can('x.y')`), nunca por rol — en back (gate/policy) y en
  front (composable). Constitución frontend Art. IV.
- **Multi-tenant por `operator_id`** en toda entidad de dominio; operador activo en el front
  (Art. VI frontend).
- **Won't Have** (rechazar y referir a `moscow.md`): SIMEL, AFIP, RAG/CV/VRP, app nativa,
  firma digital token/blockchain, tracking GPS continuo, multi-jurisdicción dinámica.

---

## 7. Reglas permanentes (recordatorio)

- Multi-tenant por `operator_id`; permisos por permiso (`can('x.y')`), nunca por rol.
- No reabrir ADRs cerrados.
- Pickup completado **inmutable** — correcciones vía `PickupCorrection` con aprobación.
- TDD estricto. Gate humano antes de cada commit. Gastón aprueba el QUÉ (decisor único desde V27).
- Español rioplatense, técnico, orientado a decisiones.

---

## Anexo — Decisiones cerradas relevantes a este flujo (no reabrir)

- **D-METODO-1** — features por SDD; mantenimiento por orquestación directa. Corte: tests de
  feature + ADR → SDD.
- **D-METODO-SPECKIT (V27)** — flujo/comandos estándar de spec-kit + artefactos en español
  formato SANA (etiqueta A-SANA); rama única en SANA-1 (`before_specify` suprimido); hooks de
  auto-commit nunca automáticos; precondición cross-repo la verifica el método; cascada con
  freeze por etapas; `CLAUDE.md` con diff antes de aplicar. Detalle en `D-METODO-SPECKIT.md`.
- **D-INTEGRACION-V26** — acumular back + front de SANA-1 en una sola rama; PR a develop
  pospuesto hasta cerrar la feature entera. Consecuencia: rama única (sin `before_specify`),
  ADR-0014/0022 en Propuesta hasta el merge.
- **D-CONTEXT-SUPERADMIN** — super-admin recibe `roles: ['super-admin']` + las 30 del catálogo.
- **Gate del QUÉ — Gastón (V27)** — Pablo ya no decide; el spec lo aprueba Gastón antes de `plan`.
- **Contrato de identidad** — dos endpoints (`GET /me`, `GET /me/context`). Cerrado, no reabrir.

### Cabos abiertos / deuda registrada (housekeeping por orquestación directa)

- **Contrato del header de operador: 400 vs 422.** El back responde **400** (`operator_header_missing`,
  middleware `resolve.operator`) ante `X-Operator-Id` ausente; la constitución frontend Art. VI dice
  "422 si falta". El spec 001 ya refleja el 400 real; falta **reconciliar la constitución** (no el spec).
- **Conflicto SANA-8/9.** ADR-0014 del front y `flujos/sana-4-pwa-recolector.md` citan SANA-8/SANA-9;
  el roadmap (`README.md`) capea en SANA-7. Reconciliar la numeración del repo.
- Si la serie del Administrativo (11 CRUDs P1) lleva **spec propia** o se anexa a 001.
- Reconciliar `SESSION_DRIVER` en `.env` (`file`) vs ADR-0021 (`database`) — deuda V26 §8.6.
- READMEs / `CLAUDE.md` desactualizados (incluye el supuesto de Docker en `sana-back`, que no
  tiene `docker-compose.yml`) — deuda de docs.
