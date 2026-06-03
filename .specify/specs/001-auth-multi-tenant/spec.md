# Spec — SANA-1 (front): Fundación de front autenticado (U2–U7)

## Metadata

| Campo | Valor |
|---|---|
| **Ticket Jira** | SANA-1 |
| **Nombre de feature** | SANA-1 front — fundación de front autenticado (U2–U7) |
| **Estado** | Borrador (pendiente de aprobación de Pablo) |
| **Aprobado por** | _(pendiente — Pablo Passaglia)_ |
| **Sprint objetivo** | Sprint 1 |
| **Crítico para demo Iraola (5 de junio)** | Sí — fundación de todo el front autenticado |
| **Versión del proyecto** | `sana-gaston` |
| **Driver de diseño** | ADR-0014 — Ruteo por permiso, aterrizaje por rol (**Estado: Propuesta**) |
| **Documento de flujo origen** | `docs/01-disenar/flujos/sana-1-auth.md` |
| **ADRs aplicables (front)** | ADR-0002, ADR-0003, ADR-0006, ADR-0013, ADR-0014 (Propuesta) |
| **ADRs de contrato (sana-back)** | ADR-0022 — API Resources, forma de `/me` |
| **Constitución frontend** | Artículos I, II, III, IV, VI, VII, VIII, X |
| **Decisiones de discovery** | D-CONTEXT-SUPERADMIN (V26 §4, cerrada) |
| **Contrapartida backend** | `sana-back/.specify/specs/001-auth-multi-tenant/` |

---

## 1. Resumen ejecutivo

Esta unidad cubre la **fundación del front autenticado** de SANA-1: lo que el SPA necesita tener resuelto, de forma transversal, para que cualquier feature posterior se monte encima sin volver a tocar identidad, autorización ni ruteo. No implementa CRUDs de negocio; implementa la **cimentación de sesión, permisos y navegación**.

Resuelve seis bloques (U2–U7): (U2) traer identidad y permisos efectivos por operador tras el login; (U3) tenerlos disponibles de forma consistente durante toda la sesión; (U4) impedir el acceso a vistas protegidas sin el permiso requerido, evaluando **siempre por permiso, nunca por rol**; (U5) aterrizar al usuario en la pantalla correcta según su rol; (U6) montar el shell autenticado con contexto de operador, switch de operador y navegación filtrada por permiso; (U7) andamiar las 5 rutas core con placeholders, cada una gateada por permiso.

Es la contraparte front del backend SANA-1. El backend ya provee **ambos** endpoints de identidad —`GET /me` y `GET /me/context`— disponibles en esta rama (ver §8). Sin esta fundación, ninguna pantalla autenticada del MVP puede construirse de forma segura ni testeable.

---

## 2. Dolores que cubre

| Dolor / Riesgo | Cómo esta unidad contribuye |
|---|---|
| Autorización condicionada por rol (frágil, viola la regla permanente) | Toda decisión de acceso y visibilidad pasa por `can('x.y')`; el nombre de rol nunca entra en una condición de autorización |
| Datos de un operador filtrándose a otro desde el cliente | El operador activo se propaga en cada request (`X-Operator-Id`) y los permisos se recargan al cambiarlo |
| Vistas accesibles sin permiso por URL directa | Navigation guard que devuelve 403 ante ruta sin permiso suficiente |
| Usuario aterrizando en una pantalla que no le corresponde | Landing por mapeo explícito rol→ruta-home tras resolver el operador |
| Cada feature reinventando guard/identidad/permisos | Fundación única; las features posteriores solo llenan su shell |

---

## 3. Historias de usuario

Prioridad **P1 (alta)** para todas: son fundación de cualquier vista autenticada y prerrequisito del resto. Behavioral (QUÉ), agnósticas de implementación.

---

### U2 — Identidad y permisos efectivos por operador, disponibles tras login

**Como** usuario que acaba de autenticarse
**Quiero** que la app conozca mi identidad y mis permisos efectivos para el operador activo
**Para** poder navegar y operar dentro del contexto correcto

**Criterios de aceptación:**
- **Dado** un login exitoso, **Cuando** la app inicializa la sesión, **Entonces** consume `GET /me` y obtiene identidad y lista de operadores del usuario (no depende del operador activo)
- **Dado** que ya hay un operador activo fijado, **Cuando** la app consume `GET /me/context`, **Entonces** obtiene los **roles** y **permisos** scopeados a ese operador
- El orden es: login → `/me` → elegir/fijar operador → `X-Operator-Id` → `/me/context` → recién entonces resolver landing y guards (ADR-0014)
- El **contrato de ambos endpoints está cerrado** (forma acordada con el back) y no se reabre en esta unidad: `GET /me` → `{ data: { id, name, email, operators[] } }`; `GET /me/context` → `{ roles[], permissions[] }`
- Los permisos efectivos son los del par (usuario, operador activo) — no los del usuario "en general"

---

### U3 — Identidad y permisos disponibles de forma consistente durante la sesión

**Como** usuario autenticado
**Quiero** que mi identidad y permisos estén disponibles de manera consistente en toda la app mientras dure la sesión
**Para** que ninguna pantalla tome decisiones con datos de permisos desactualizados o ausentes

**Criterios de aceptación:**
- **Dado** que la identidad/permisos ya se hidrataron, **Cuando** navego entre vistas, **Entonces** cualquier parte de la app accede a los mismos datos sin volver a pedirlos innecesariamente
- **Dado** un refresh del navegador con sesión vigente (cookie HttpOnly), **Cuando** la app rehidrata, **Entonces** vuelve a tener identidad y permisos disponibles antes de resolver rutas protegidas
- **Dado** un cambio de operador activo (U6), **Cuando** se completa, **Entonces** los permisos en memoria reflejan el nuevo par (usuario, operador) y se descartan los del operador anterior
- La fuente de verdad de permisos es única (un store de identidad/permisos); las vistas no mantienen copias divergentes

---

### U4 — Sin el permiso requerido no se accede a una vista protegida

**Como** sistema
**Quiero** bloquear el acceso a una vista cuando el usuario no tiene el permiso requerido
**Para** evitar exposición de pantallas o datos fuera del scope del usuario

**Criterios de aceptación:**
- **Dado** un usuario autenticado **sin** el permiso que una ruta declara, **Cuando** intenta acceder (incluida URL directa), **Entonces** recibe **403** (no redirige a login: ya está autenticado)
- **Dado** un usuario **no autenticado**, **Cuando** intenta acceder a una ruta protegida, **Entonces** se lo redirige a login
- La autorización se evalúa **siempre por permiso** vía `can('x.y')`, **nunca** por nombre de rol — ni en el guard, ni en la visibilidad de menú/acciones
- La visibilidad de ítems de navegación y acciones también se decide por `can('x.y')` (un ítem que el usuario no puede pisar no se muestra)
- El requisito de cada ruta se declara en su `meta`: `permission: 'x.y'` (uno), `anyPermission: ['x.y','x.z']` (al menos uno), o solo `requiresAuth`

---

### U5 — Landing por rol tras login

**Como** usuario que completa el login
**Quiero** aterrizar automáticamente en la pantalla que corresponde a mi rol
**Para** empezar a trabajar sin navegar manualmente

**Criterios de aceptación:**
- **Dado** un login exitoso con operador ya resuelto, **Cuando** se conoce el rol scopeado al operador, **Entonces** se me dirige a la ruta-home de ese rol según el **mapeo explícito rol→ruta** (ADR-0014)
- El aterrizaje es la **única** excepción consciente en la que el rol participa, y solo para **elegir punto de entrada** — nunca para conceder o negar acceso
- **Dado** un super-admin, **Cuando** se resuelve su landing, **Entonces** su rol es resoluble como `['super-admin']` (D-CONTEXT-SUPERADMIN, V26 §4)
- **Dado** un usuario hipotético con más de un rol, **Cuando** se resuelve la landing, **Entonces** se toma el primer match según el orden declarado en el mapa (hoy no aplica: los roles no se solapan)
- El mapa rol→ruta-home vigente para esta unidad:

  | Rol | Ruta-home |
  |---|---|
  | Administrativo | `/` |
  | Recolector | `/recolector` |
  | Operador | `/planta` |
  | Gerencia | `/gerencia` |
  | Generador | `/portal` |

---

### U6 — Shell autenticado con contexto de operador, switch y navegación filtrada

**Como** usuario autenticado
**Quiero** un shell de aplicación que muestre el operador activo, me permita cambiarlo (si tengo varios) y exponga solo la navegación que puedo usar
**Para** trabajar con claridad de contexto y sin ver opciones que no me corresponden

**Criterios de aceptación:**
- **Dado** que el shell está montado, **Cuando** lo veo, **Entonces** identifica el **operador activo** en uso
- **Dado** que pertenezco a un solo operador, **Cuando** completo login, **Entonces** el operador queda fijado automáticamente y la opción de cambio **no** aparece
- **Dado** que pertenezco a 2 o más operadores, **Cuando** uso "Cambiar operador", **Entonces** la app recarga los permisos del nuevo par, descarta cachés en memoria del operador anterior, y si el rol difiere me redirige al landing del nuevo rol
- El operador activo se propaga como header `X-Operator-Id` en cada request; sin él, el back responde **400** (`operator_header_missing`, middleware `resolve.operator`) en endpoints que lo requieren
- La navegación se filtra por `can('x.y')`: solo aparecen los destinos para los que el usuario tiene permiso
- **Dado** que cierro sesión, **Cuando** se completa el logout, **Entonces** se invalida la sesión en el servidor e intentar cualquier ruta protegida me redirige a login

---

### U7 — Cinco rutas core andamiadas con placeholders, gateadas por permiso

**Como** sistema
**Quiero** las 5 áreas del producto andamiadas como rutas con contenido placeholder, cada una protegida por su permiso
**Para** que el ruteo y la autorización sean testeables ya, y cada feature posterior llene su shell sin tocar el guard

**Criterios de aceptación:**
- Existen las 5 rutas core, cada una con su requisito de permiso declarado en `meta`:

  | Ruta | `meta` de autorización | Contenido en esta unidad |
  |---|---|---|
  | `/` | `permission: 'user.view'` | placeholder (CRUDs reales en serie posterior) |
  | `/recolector` | `permission: 'route.view_own'` | placeholder/shell (contenido SANA-3/4) |
  | `/planta` | `anyPermission: ['reception.create','reception.reconcile']` | placeholder/shell (contenido SANA-5) |
  | `/gerencia` | `permission: 'dashboard.view'` | placeholder/shell (contenido de Gerencia — SANA-N a confirmar) |
  | `/portal` | `anyPermission: ['troquel.view','report.view']` | placeholder/shell (portal del Generador — SANA-7) |

- **Dado** un usuario sin el permiso de una ruta, **Cuando** intenta acceder, **Entonces** recibe 403 (verificable de forma aislada, p. ej. `/planta` → 403 sin `reception.*`), aunque el contenido sea placeholder
- Cada ruta es un punto de extensión: la feature posterior reemplaza el placeholder por contenido real **sin** modificar el guard ni el mapa de landing

---

## 4. Reglas de negocio numeradas (front)

IDs con prefijo `FRONT-` para no colisionar con las `REGLA-0xx` del backend (de las que estas son la contraparte de cliente).

### Autorización
- **FRONT-001** — La autorización se evalúa siempre por permiso (`can('x.y')`), nunca por nombre de rol (contraparte de REGLA-019/020 del back; ADR-0002, ADR-0014)
- **FRONT-002** — Los permisos nunca se evalúan directamente en el template: siempre vía composable de permisos del feature (`use<Feature>Permissions`) — Constitución frontend, Artículo IV
- **FRONT-003** — Una ruta protegida sin permiso suficiente devuelve 403; una ruta protegida sin autenticación redirige a login
- **FRONT-004** — La visibilidad de ítems de menú y acciones se decide por permiso; un destino no permitido no se muestra

### Identidad y sesión
- **FRONT-005** — La sesión vive en cookie HttpOnly; nunca se guardan tokens ni permisos en `localStorage`/`sessionStorage` (Constitución frontend, Artículos III y VIII)
- **FRONT-006** — La identidad/permisos tienen una única fuente de verdad en el cliente (store de identidad/permisos); las vistas no mantienen copias divergentes
- **FRONT-007** — El logout destruye la sesión en el servidor; no es una limpieza local de tokens

### Operador activo (multi-tenant)
- **FRONT-008** — El operador activo se propaga en cada request como header `X-Operator-Id` (contraparte de REGLA-015 del back; ADR-0003). **Header de operador ausente → 400** (`operator_header_missing`, request mal formado), distinto de un eventual **422** de validación de payload (FormRequest): el 422 es otra preocupación y no aplica a la ausencia del header
- **FRONT-009** — Si el usuario pertenece a un solo operador, se fija automáticamente al login sin pantalla/opción de selección
- **FRONT-010** — Cambiar el operador activo recarga los permisos del nuevo par (usuario, operador) y limpia caché en memoria del operador anterior (contraparte de REGLA-017 del back)

### Ruteo y aterrizaje
- **FRONT-011** — El aterrizaje post-login se resuelve por mapeo explícito rol→ruta-home, y es la única excepción donde el rol participa, solo para elegir punto de entrada (ADR-0014)
- **FRONT-012** — La landing se resuelve **después** de fijar el operador activo (el rol efectivo depende del operador — Spatie teams mode; ADR-0014)
- **FRONT-013** — Ante multi-rol (no aplica hoy), la landing toma el primer match del orden declarado en el mapa

---

## 5. Criterios de aceptación globales

- **CA-G-01** — Un usuario sin el permiso requerido recibe 403 al pisar una ruta protegida, incluso accediendo por URL directa y aun cuando el contenido sea placeholder
- **CA-G-02** — En ningún punto del front la autorización ni la visibilidad dependen del nombre de rol (`hasRole(...)` no se usa para lógica de UI — Artículo VIII)
- **CA-G-03** — Tras fijar/cambiar el operador activo, todo request subsiguiente lleva `X-Operator-Id` correcto y los permisos en memoria corresponden a ese operador
- **CA-G-04** — Tras logout, cualquier intento de acceder a una ruta protegida redirige a login
- **CA-G-05** — La landing post-login dirige a la ruta-home correcta según el rol resuelto sobre el operador activo
- **CA-G-06** — Las 5 rutas core existen y cada una rechaza con 403 a quien no tiene su permiso declarado (test de ruteo aislado de contenido)

---

## 6. Edge cases y flujos alternativos

| Caso | Comportamiento esperado |
|---|---|
| Usuario autenticado intenta ruta sin su permiso (URL directa) | 403, sin redirigir a login |
| Usuario no autenticado intenta ruta protegida | Redirección a login |
| Refresh del navegador con sesión vigente | Rehidratación de identidad/permisos antes de resolver la ruta protegida |
| Usuario con un solo operador | Operador fijado automáticamente; sin opción de cambio en el shell |
| Cambio de operador con rol distinto en el nuevo | Recarga de permisos + redirección al landing del nuevo rol |
| Identidad/permisos aún no hidratados al resolver una ruta | El guard espera la hidratación de `/me` + `/me/context` (ambos disponibles en el back) antes de resolver la ruta protegida (ver §8) |
| Super-admin | Rol resoluble como `['super-admin']` (D-CONTEXT-SUPERADMIN, V26 §4); landing por default en `/` — ver §9 |
| Pérdida de acceso al operador activo durante la sesión | El back fuerza el cierre de sesión en el próximo request (contraparte de H-USER-04 del back); el front maneja el logout resultante |

---

## 7. Fuera de scope

Esta unidad **NO incluye**:

- **Los 11 CRUDs P1 del Administrativo** (gestión de usuarios, Generadores, GeneratorResponsibles, Choferes, Vehículos, Plantas, etc.) — **serie posterior, cuelga de U7** (cada CRUD se monta sobre la ruta `/` ya andamiada y gateada)
- Contenido real de `/recolector`, `/planta`, `/gerencia`, `/portal` (SANA-3/4, SANA-5, Gerencia [SANA-N a confirmar], y SANA-7 — portal del Generador — respectivamente)
- Definición o cambio del contrato de `GET /me` y `GET /me/context` (contrato cerrado, no se reabre)
- Implementación backend de `GET /me/context` (es dependencia, no parte de esta unidad)
- PWA offline / Service Worker / IndexedDB de la vista del Recolector (Artículo V; se aborda en SANA-4)
- 2FA/MFA, SSO, self-registration, roles dinámicos, UI de permisos granulares
- **Won't Have global del MVP**: SIMEL, AFIP, Redis (como dependencia de producto del front), RAG / capa de agentes IA en runtime, app nativa

**Reglas de dominio que enmarcan la unidad** (vigentes aunque su enforcement principal viva en el back): multi-tenant por `operator_id`; autorización por permiso; un pickup completado es inmutable (regla de SANA-4, no se ejerce acá pero no se contradice).

---

## 8. Dependencias

### Antes de implementar
- Aplicación Vue 3 + TS inicializada con estructura por features (Artículo II) — **ya presente**
- Auth Sanctum cookie-based operativa (login end-to-end) — **ya presente** (flujos F3a/F3b/F3c cerrados en la rama)
- `authStore` (store de identidad y permisos) como fuente de verdad — su forma concreta (cacheo de `/me` y `/me/context`, recarga al cambiar operador) se define en esta unidad (deuda señalada en ADR-0014)
- `operatorStore` con inyección de `X-Operator-Id` vía interceptor — **ya presente** (ADR-0013)

### Dependencia satisfecha (back)
- **`GET /me` y `GET /me/context`** están **ambos implementados** en el back en esta rama (B1, `cd0085b`): rutas `account.me` y `account.context` en `routes/api.php`, método `AccountController::context`, cubiertos por `MeContextControllerTest` (5 tests verdes). ADR-0014 los marcaba pendientes al redactarse; **ya no constituyen dependencia bloqueante**. La forma acordada está disponible para consumir: `GET /me` → `{ data: { id, name, email, operators[] } }`; `GET /me/context` → `{ roles[], permissions[] }`.
- **Contrato HTTP de `/me/context`** (verificado contra `MeContextControllerTest`; el gating de operador lo da el middleware compartido `resolve.operator`): **200** ok (`{ roles[], permissions[] }`, plano sin wrapper `data`) · **400** sin header `X-Operator-Id` (`operator_header_missing`) · **401** sin autenticación · **403** operador inexistente **o** sin membresía activa (mismo body `operator_access_denied`, indistinguibles a propósito).

### Esta unidad habilita
- La serie de **11 CRUDs P1** del Administrativo (cuelgan de `/`)
- El contenido real de las vistas Recolector / Planta / Gerencia / Portal (SANA-3/4, SANA-5, Gerencia [SANA-N a confirmar], SANA-7)

---

## 9. Decisiones provisionales y puntos a confirmar

> ⚠️ **A CONFIRMAR antes de pasar a `/speckit-plan`**

| # | Punto | Estado |
|---|---|---|
| 1 | **ADR-0014 está en estado `Propuesta`**, no `Aceptada` (índice de ADRs). Pasa a `Aceptada` al mergear el PR que lo crea. Esta spec se apoya en una decisión aún no ratificada. | A confirmar (ratificación de ADR-0014) |
| 2 | **Resolución de landing para super-admin**: ADR-0014 define el mapa para los 5 roles de negocio; el super-admin no figura en esa tabla. Default propuesto: super-admin aterriza en `/` (satisface `user.view`; flujos operator-scoped reservados/no construidos — ADR-0019, sana-back). **PENDIENTE DE CONFIRMACIÓN DE PABLO.** | A confirmar (Pablo) |
| 3 | **Orden de landing ante multi-rol**: deuda explícita de ADR-0014 (no aplica hoy; cerrar cuando exista multi-rol real). | Diferido (no bloquea esta unidad) |

### Cerrado (no requiere confirmación para arrancar)
- Autorización 100% por permiso, landing por mapeo explícito (ADR-0014, opción elegida)
- Contrato `GET /me` y `GET /me/context` cerrado (no se reabre)
- Mapa rol→ruta-home de las 5 áreas (ADR-0014, tabla §3 U5/U7)
- **D-CONTEXT-SUPERADMIN (V26 §4, cerrada)**: super-admin rol resoluble como `['super-admin']`

---

## 10. Reglas de constitución aplicables (frontend)

- **Artículo I** — Stack (Vue 3 + TS + Vite + Pinia + Vue Router + Axios `withCredentials`)
- **Artículo II** — Estructura por features (`views/` montadas por el router; `hooks/use<Nombre>Permissions.ts` obligatorio por feature)
- **Artículo III** — Auth Sanctum cookie-based (sesión en cookie HttpOnly; nunca tokens en `localStorage`/`sessionStorage`)
- **Artículo IV** — Permisos siempre vía composable; nunca evaluar permisos en el template
- **Artículo VI** — Operador activo / multi-tenant (`X-Operator-Id` en cada request). Nota: el Artículo VI de la constitución dice "422 si falta", pero el back implementado responde **400** (`operator_header_missing`) — ver contrato en §8. Discrepancia doc-vs-código a reconciliar en la constitución, no en este spec
- **Artículo VII** — Tests (composables de permisos, componentes con lógica condicional, servicios de API; selectores `data-test`)
- **Artículo VIII** — Convenciones (no `hasRole(...)` para UI; permisos siempre; texto user-facing en español rioplatense)
- **Artículo X** — Flujo SDD con spec-kit; specs en `.specify/specs/<NNN>-<feature>/`

---

## 11. Notas para `/speckit-plan`

Cuando esta unidad pase a `/speckit-plan`, el plan técnico debe abordar (sin reabrir el QUÉ):

- Store de identidad/permisos: forma de cacheo de `/me` y `/me/context`, momento de hidratación, recarga al cambiar operador (deuda de ADR-0014)
- Navigation guard de Vue Router que lee permisos y resuelve `meta.permission` / `meta.anyPermission` / `requiresAuth`, devolviendo 403 vs redirect a login
- Resolución de landing (mapa rol→ruta-home) ejecutada **después** de fijar operador activo
- Shell autenticado: indicador de operador activo, selector de operador (condicionado a >1 operador), navegación filtrada por `can()`
- Las 5 rutas core con componentes placeholder y su `meta` de permiso
- Composables de permisos por área (`use<Area>Permissions`) exponiendo los `computed` de UI
- Tests: ruteo aislado (403 por ruta sin permiso), landing por rol, switch de operador (recarga de permisos + limpieza de caché), guard autenticado vs no autenticado
- Consumo de `GET /me/context` (ya disponible en el back) para hidratar guard y landing; definir momento de hidratación y manejo de los códigos del endpoint (400 sin header de operador, 403 sin membresía, 401 sin auth)

---

*Spec generada a partir de `docs/01-disenar/flujos/sana-1-auth.md` y, principalmente, de ADR-0014 (Propuesta). Espeja el formato de `sana-back/.specify/specs/001-auth-multi-tenant/spec.md`. Estado: Borrador — pendiente de aprobación de Pablo y de la ratificación de ADR-0014 antes de pasar a `/speckit-plan`.*
