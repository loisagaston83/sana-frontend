# PR — feat(sana-4): front de la PWA del Recolector — offline-first (F1/F2/F3)

**Base:** `develop` ← **Head:** `feature/SANA-4-pwa-recolector`

## Qué

La **PWA del Recolector**: el chofer ve su **ruta del día** en el celular, registra cada
recolección (llegada con GPS, talonario, ítems, foto y firma) y todo funciona
**offline-first** con sincronización automática al volver la señal.

## Por qué

Refs: SANA-4. Es la app de campo del chofer — offline-first (ADR-0006), shell mobile-first
separado del back-office (ADR-0026), sobre la auth cookie-based ya existente.

## Cómo

- `features/recolector`: **`RutaDelDiaView`** (F1, `GET /me/route-today`), **`ParadaView`**
  (F2, captura), **`RecolectorLayout`** (mobile-first; `/recolector*` no usa `meta.shell`).
- **Infra PWA**: `vite-plugin-pwa` (service worker Workbox + manifest instalable) + **Dexie**
  (IndexedDB: cola de pickups + cache de la ruta) — ambas justificadas por ADR-0006.
- **US3 (offline)**: captura **always-enqueue** (nunca se pierde), `syncService` con
  **reintento idempotente** por uuid (sin red→pendiente; error de negocio→conflicto, sin
  frenar la cola), estado por parada, **banner +24h** (FR-012), auto-sync al volver `online`.
- `turnoStore` orquesta cola + cache + sync. `clientUuid` con fallback `getRandomValues`
  (para HTTP no seguro). `SignaturePad` y `useGeolocation` sin dependencias.

## Cómo probarlo

- `npm i && npm run dev` → `http://sanafront.sana.local:5173`, login `chofer.a1@sana.local`,
  tocar una parada y capturar la recolección.
- `npm run type-check` / `npm run lint` / `npm run test:unit` (**104 tests**) / `npm run build`
  (genera `dist/sw.js`).

## Riesgos

- Deps nuevas (`vite-plugin-pwa`, `dexie`) cubiertas por ADR-0006.
- **El SW solo se registra en HTTPS o localhost** (ADR-0025): en `http://sanafront.sana.local`
  no. La cola/reintento funcionan igual; "abrir la app sin red" + instalación requieren TLS.
- Pendientes (no bloqueantes): QR por cámara (hoy se elige el talonario de una lista, sumar
  lib requiere ADR) e íconos PNG 192/512 del manifest (hoy reusa el favicon).
- Riesgo acotado: feature nueva bajo `features/recolector`; no toca los módulos de gestión.

## Checklist

- [x] type-check, lint y tests (104) verdes; `build` OK con SW generado.
- [x] Deps nuevas justificadas por ADR (0006).
- [ ] Tests de vista del módulo `recolector` (follow-up, sigue el precedente del repo).
