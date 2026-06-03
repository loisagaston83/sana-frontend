# D-METODO-SPECKIT — Cómo se usa spec-kit en `sana-gaston`

> **Estado:** Cerrada (V27). · **Decisor:** Gastón (único). · **Alcance:** 002 en adelante;
> el 001 (back y front) es estado heredado que se alinea sin urgencia.
>
> **Base de evidencia:** PASO 0 read-only de la fase `plan` (V27), verificado contra disco:
> hooks de `extensions.yml`, plantillas de `.specify/templates/`, SKILLs de `.claude/skills/`.

---

## 1. Contexto

Al pasar del 001 (sembrado a mano, en la época de aprendizaje de SDD) a las features
siguientes, había que decidir explícitamente **cómo se usa spec-kit** en vez de seguir por
inercia. Se planteó como dos opciones: **A** (spec-kit estándar tal cual) vs **B** (plantilla
SANA formalizada). El PASO 0 mostró que la dicotomía era falsa: se puede usar el **flujo y los
comandos estándar** y, a la vez, **autorar los artefactos en español**. Esta decisión fija ese
híbrido y sus reglas.

---

## 2. Decisión

1. **Flujo y comandos: estándar de spec-kit.** `specify → clarify (opc.) → plan → tasks →
   analyze (opc.) → implement`. Sin reinventar comandos.
2. **Artefactos: autorados en español, formato propio SANA.** `spec.md`, `plan.md`, etc. NO se
   generan con la plantilla genérica en inglés (`.specify/templates/*-template.md`), que existe
   pero se descarta. Se autora a mano espejando el formato del 001 (H1, Metadata, secciones en
   español), para que la familia de artefactos sea consistente.
3. **Rama: única mientras dure SANA-1** (D-INTEGRACION-V26). El único hook que ramifica
   (`before_specify` → `speckit.git.feature`) **se suprime** (Opción A: el ejecutor no corre el
   comando de rama). Las demás fases (`plan`, `tasks`, …) **no tienen hook de rama** — verificado.
4. **Hooks de auto-commit: nunca automáticos.** `auto_execute_hooks: true` solo ejecuta los hooks
   `optional: false`. Los de commit por fase (`before_plan`/`after_plan` = `speckit.git.commit`)
   son `optional: true` → el SKILL los *ofrece*, no los corre. **El commit es siempre gate humano.**
5. **Gate del QUÉ: Gastón (decisor único).** El `spec.md` lo aprueba Gastón antes de `plan`.
   (Histórico: este gate era de Pablo; desde V27 Pablo ya no decide.)
6. **Precondición cross-repo la verifica el método, NO la herramienta.** El SKILL de `plan` no
   impone "primero el plan-backend"; esa regla vive en nuestro criterio. El plan de front
   requiere que los endpoints que consume existan en el back → **chequeo manual en el PASO 0**
   de cada plan de front.
7. **Operaciones en cascada: freeze por etapas.** `plan` genera `research.md` (Phase 0),
   `data-model.md`/`contracts/`/`quickstart.md` (Phase 1) + completa `plan.md`. No se corre de
   una: freno **post-Setup, post-Phase 0, post-Phase 1**.
8. **`CLAUDE.md` no se escribe a ciegas.** El SKILL de `plan` toca `CLAUDE.md` (marcadores
   `<!-- SPECKIT START/END -->`, "agent context"). Cualquier fase que lo modifique **reporta el
   diff antes de aplicarlo**; no es un side-effect silencioso.

---

## 3. Honestidad sobre la etiqueta

Lo elegido se rotuló "A", pero **no es A puro**: A puro usaría la plantilla genérica en inglés.
Lo real es **flujo/comandos estándar (A) + artefactos en español formato SANA (sabor B)**. Etiqueta
operativa: **A-SANA**. Se nombra así para no engañarse: cuando alguien diga "seguimos spec-kit
estándar", el matiz es que los *artefactos* son propios, no la plantilla de fábrica.

---

## 4. Qué cierra

- **Cabo de rama** (A estándar ramifica vs D-INTEGRACION-V26 rama única): resuelto — solo
  `specify` ramificaría, y se suprime; el resto no ramifica.
- **Cabo de idioma/plantilla**: resuelto — español, formato SANA, a mano.

Las guías (`GUIA-OPERATIVA-SPECKIT-SANA.md`, `AYUDA-MEMORIA-FLUJO-FEATURE.md`) dejan de marcar
estos puntos como abiertos y referencian esta decisión.

---

## 5. Qué queda abierto / reevaluar

- **Rama en SANA-2.** "Rama única" es decisión de SANA-1 (D-INTEGRACION-V26). Al cerrar SANA-1 y
  abrir SANA-2, reevaluar si se sigue acumulando o se vuelve a rama-por-feature (A estándar).
- **`data-model.md`/`contracts/` del front.** El back ya los tiene. El front es consumidor de API,
  no dueño del modelo. Al llegar a Phase 1 del primer `plan` de front, decidir qué sentido tienen
  esos artefactos en el front (modelos de view/store vs duplicar el back) — no se prejuzga acá.
- **Migración del 001 a la convención.** Baja prioridad, housekeeping por orquestación directa.
