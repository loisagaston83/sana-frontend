---
description: "Plantilla de lista de tareas para implementación de una feature"
---

# Tareas — [FEATURE NAME]  (Tasks)

**Input**: Documentos de diseño desde `.specify/specs/[###-feature-name]/`

**Prerrequisitos (Prerequisites)**: plan.md (requerido), spec.md (requerido para las historias de usuario), research.md, data-model.md, contracts/

**Tests (Tests)**: las historias incluyen tareas de test. En SANA los tests son OBLIGATORIOS (constitución Art. IV, TDD no-negociable): se escriben PRIMERO y deben FALLAR antes de implementar (RED → GREEN). NO son opcionales.

**Organización (Organization)**: las tareas se agrupan por historia de usuario para permitir implementar y testear cada historia de forma independiente.

> **Nota.** Esta plantilla la completa el comando `/speckit-tasks`. Los encabezados llevan el
> nombre en español con el ancla en inglés entre paréntesis: el cuerpo y la lectura son en
> español (convención SANA, D-METODO-SPECKIT), y el string en inglés se conserva para que el
> flujo del comando referencie cada sección sin ambigüedad. Idioma de contenido: español
> rioplatense. NO borrar las anclas en inglés de los encabezados, ni cambiar la semántica de
> los gates RED/GREEN ni los marcadores `[P]`.

## Formato (Format): `[ID] [P?] [Story] Description`

- **[P]**: puede correr en paralelo (archivos distintos, sin dependencias)
- **[Story]**: a qué historia de usuario pertenece la tarea (e.g. US1, US2, US3)
- Incluir rutas de archivo exactas en las descripciones

## Convenciones de Rutas (Path Conventions)

- **Proyecto único (Single project)**: `src/`, `tests/` en la raíz del repo
- **App web (Web app)**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` o `android/src/`
- Las rutas de abajo asumen proyecto único — ajustar según la estructura de plan.md

<!--
  ============================================================================
  IMPORTANTE: las tareas de abajo son TAREAS DE EJEMPLO, solo ilustrativas.

  El comando /speckit-tasks DEBE reemplazarlas con tareas reales basadas en:
  - Las historias de usuario de spec.md (con sus prioridades P1, P2, P3...)
  - Los requerimientos de la feature en plan.md
  - Las entidades de data-model.md
  - Los endpoints de contracts/

  Las tareas DEBEN organizarse por historia de usuario para que cada historia pueda:
  - Implementarse de forma independiente
  - Testearse de forma independiente
  - Entregarse como un incremento de MVP

  NO conservar estas tareas de ejemplo en el tasks.md generado.
  ============================================================================
-->

## Fase 1: Setup — Infraestructura Compartida (Phase 1: Setup — Shared Infrastructure)

**Propósito (Purpose)**: inicialización del proyecto y estructura básica

- [ ] T001 Crear la estructura del proyecto según el plan de implementación
- [ ] T002 Inicializar el proyecto [language] con las dependencias de [framework]
- [ ] T003 [P] Configurar las herramientas de linting y formateo

---

## Fase 2: Fundacional — Prerrequisitos Bloqueantes (Phase 2: Foundational — Blocking Prerequisites)

**Propósito (Purpose)**: infraestructura central que DEBE estar completa antes de CUALQUIER historia de usuario

**⚠️ CRÍTICO (CRITICAL)**: ninguna historia de usuario puede empezar hasta que esta fase esté completa

Ejemplos de tareas fundacionales (ajustar según el proyecto):

- [ ] T004 Configurar el esquema de base de datos y el framework de migraciones
- [ ] T005 [P] Implementar el framework de autenticación/autorización
- [ ] T006 [P] Configurar el ruteo de la API y la estructura de middleware
- [ ] T007 Crear los modelos/entidades base de los que dependen todas las historias
- [ ] T008 Configurar el manejo de errores y la infraestructura de logging
- [ ] T009 Configurar la gestión de configuración por entorno

**Punto de control (Checkpoint)**: fundación lista — la implementación de historias puede empezar en paralelo

---

## Fase 3: Historia de Usuario 1 — [Título] (Phase 3: User Story 1) — Prioridad: P1 🎯 MVP

**Objetivo (Goal)**: [descripción breve de lo que entrega esta historia]

**Test Independiente (Independent Test)**: [cómo verificar que esta historia funciona por sí sola]

### Tests de la Historia 1 (Tests for User Story 1) ⚠️

> **NOTA (RED→GREEN): escribir estos tests PRIMERO y verificar que FALLAN antes de implementar.**

- [ ] T010 [P] [US1] Test de contrato para [endpoint] en tests/contract/test_[name].py
- [ ] T011 [P] [US1] Test de integración para [user journey] en tests/integration/test_[name].py

### Implementación de la Historia 1 (Implementation for User Story 1)

- [ ] T012 [P] [US1] Crear el modelo [Entity1] en src/models/[entity1].py
- [ ] T013 [P] [US1] Crear el modelo [Entity2] en src/models/[entity2].py
- [ ] T014 [US1] Implementar [Service] en src/services/[service].py (depende de T012, T013)
- [ ] T015 [US1] Implementar [endpoint/feature] en src/[location]/[file].py
- [ ] T016 [US1] Agregar validación y manejo de errores
- [ ] T017 [US1] Agregar logging para las operaciones de la historia 1

**Punto de control (Checkpoint)**: en este punto, la Historia 1 debería estar completamente funcional y testeable de forma independiente

---

## Fase 4: Historia de Usuario 2 — [Título] (Phase 4: User Story 2) — Prioridad: P2

**Objetivo (Goal)**: [descripción breve de lo que entrega esta historia]

**Test Independiente (Independent Test)**: [cómo verificar que esta historia funciona por sí sola]

### Tests de la Historia 2 (Tests for User Story 2) ⚠️

- [ ] T018 [P] [US2] Test de contrato para [endpoint] en tests/contract/test_[name].py
- [ ] T019 [P] [US2] Test de integración para [user journey] en tests/integration/test_[name].py

### Implementación de la Historia 2 (Implementation for User Story 2)

- [ ] T020 [P] [US2] Crear el modelo [Entity] en src/models/[entity].py
- [ ] T021 [US2] Implementar [Service] en src/services/[service].py
- [ ] T022 [US2] Implementar [endpoint/feature] en src/[location]/[file].py
- [ ] T023 [US2] Integrar con los componentes de la Historia 1 (si hace falta)

**Punto de control (Checkpoint)**: en este punto, las Historias 1 Y 2 deberían funcionar de forma independiente

---

## Fase 5: Historia de Usuario 3 — [Título] (Phase 5: User Story 3) — Prioridad: P3

**Objetivo (Goal)**: [descripción breve de lo que entrega esta historia]

**Test Independiente (Independent Test)**: [cómo verificar que esta historia funciona por sí sola]

### Tests de la Historia 3 (Tests for User Story 3) ⚠️

- [ ] T024 [P] [US3] Test de contrato para [endpoint] en tests/contract/test_[name].py
- [ ] T025 [P] [US3] Test de integración para [user journey] en tests/integration/test_[name].py

### Implementación de la Historia 3 (Implementation for User Story 3)

- [ ] T026 [P] [US3] Crear el modelo [Entity] en src/models/[entity].py
- [ ] T027 [US3] Implementar [Service] en src/services/[service].py
- [ ] T028 [US3] Implementar [endpoint/feature] en src/[location]/[file].py

**Punto de control (Checkpoint)**: todas las historias de usuario deberían estar funcionales de forma independiente

---

[Agregar más fases de historias según haga falta, siguiendo el mismo patrón]

---

## Fase N: Pulido y Asuntos Transversales (Phase N: Polish & Cross-Cutting Concerns)

**Propósito (Purpose)**: mejoras que afectan a múltiples historias de usuario

- [ ] TXXX [P] Actualización de documentación en docs/
- [ ] TXXX Limpieza y refactor de código
- [ ] TXXX Optimización de rendimiento en todas las historias
- [ ] TXXX [P] Tests unitarios adicionales en tests/unit/
- [ ] TXXX Endurecimiento de seguridad (security hardening)
- [ ] TXXX Correr la validación de quickstart.md

---

## Dependencias y Orden de Ejecución (Dependencies & Execution Order)

### Dependencias entre Fases (Phase Dependencies)

- **Setup (Fase 1)**: sin dependencias — puede empezar de inmediato
- **Fundacional (Fase 2)**: depende de que termine Setup — BLOQUEA todas las historias
- **Historias de Usuario (Fase 3+)**: todas dependen de que termine la fase Fundacional
  - Las historias pueden luego avanzar en paralelo (si hay equipo)
  - O en secuencia, por orden de prioridad (P1 → P2 → P3)
- **Pulido (fase final)**: depende de que estén completas todas las historias deseadas

### Dependencias entre Historias (User Story Dependencies)

- **Historia 1 (P1)**: puede empezar después de la Fundacional (Fase 2) — sin dependencias de otras historias
- **Historia 2 (P2)**: puede empezar después de la Fundacional (Fase 2) — puede integrar con US1 pero debe ser testeable de forma independiente
- **Historia 3 (P3)**: puede empezar después de la Fundacional (Fase 2) — puede integrar con US1/US2 pero debe ser testeable de forma independiente

### Dentro de Cada Historia (Within Each User Story)

- Los tests DEBEN escribirse y FALLAR antes de implementar
- Modelos antes que servicios
- Servicios antes que endpoints
- Implementación central antes que integración
- Historia completa antes de pasar a la siguiente prioridad

### Oportunidades de Paralelismo (Parallel Opportunities)

- Todas las tareas de Setup marcadas con [P] pueden correr en paralelo
- Todas las tareas Fundacionales marcadas con [P] pueden correr en paralelo (dentro de la Fase 2)
- Una vez completa la fase Fundacional, todas las historias pueden empezar en paralelo (si la capacidad del equipo lo permite)
- Todos los tests de una historia marcados con [P] pueden correr en paralelo
- Los modelos dentro de una historia marcados con [P] pueden correr en paralelo
- Distintas historias pueden trabajarse en paralelo por distintos miembros del equipo

---

## Ejemplo de Paralelismo: Historia 1 (Parallel Example: User Story 1)

```bash
# Lanzar todos los tests de la Historia 1 juntos:
Task: "Test de contrato para [endpoint] en tests/contract/test_[name].py"
Task: "Test de integración para [user journey] en tests/integration/test_[name].py"

# Lanzar todos los modelos de la Historia 1 juntos:
Task: "Crear el modelo [Entity1] en src/models/[entity1].py"
Task: "Crear el modelo [Entity2] en src/models/[entity2].py"
```

---

## Estrategia de Implementación (Implementation Strategy)

### Primero el MVP (MVP First) — solo Historia 1

1. Completar Fase 1: Setup
2. Completar Fase 2: Fundacional (CRÍTICO — bloquea todas las historias)
3. Completar Fase 3: Historia 1
4. **PARAR y VALIDAR**: testear la Historia 1 de forma independiente
5. Deploy/demo si está lista

### Entrega Incremental (Incremental Delivery)

1. Completar Setup + Fundacional → fundación lista
2. Sumar Historia 1 → testear independiente → Deploy/Demo (¡MVP!)
3. Sumar Historia 2 → testear independiente → Deploy/Demo
4. Sumar Historia 3 → testear independiente → Deploy/Demo
5. Cada historia agrega valor sin romper las anteriores

### Estrategia de Equipo en Paralelo (Parallel Team Strategy)

Con varios desarrolladores:

1. El equipo completa Setup + Fundacional en conjunto
2. Una vez terminada la Fundacional:
   - Dev A: Historia 1
   - Dev B: Historia 2
   - Dev C: Historia 3
3. Las historias se completan e integran de forma independiente

---

## Notas (Notes)

- Tareas [P] = archivos distintos, sin dependencias
- La etiqueta [Story] mapea la tarea a una historia específica para trazabilidad
- Cada historia debe poder completarse y testearse de forma independiente
- Verificar que los tests fallan antes de implementar
- Commitear después de cada tarea o grupo lógico
- Parar en cualquier punto de control para validar la historia de forma independiente
- Evitar: tareas vagas, conflictos en el mismo archivo, dependencias cruzadas entre historias que rompan la independencia
