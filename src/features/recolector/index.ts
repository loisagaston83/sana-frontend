/**
 * Barrel del feature Recolector (SANA-4, PWA). Primera iteración: F1 read-only online
 * (ver la ruta del día). La captura offline, el troquel y la cola de sync llegan en
 * iteraciones siguientes (US2/US3).
 */
export { default as RutaDelDiaView } from './views/RutaDelDiaView.vue'
export { default as RecolectorLayout } from './components/RecolectorLayout.vue'
export { getRouteToday } from './service/recolectorApi'
export { useRecolectorPermissions } from './hooks/useRecolectorPermissions'
export type * from './types/ruta'
