/**
 * Barrel del feature Recolector (SANA-4, PWA). Iteración online: F1 (ver la ruta del
 * día) + F2 (captura de la recolección en la parada). La cola de sync offline y la PWA
 * instalable llegan en iteraciones siguientes (US3 / infra PWA).
 */
export { default as RutaDelDiaView } from './views/RutaDelDiaView.vue'
export { default as ParadaView } from './views/ParadaView.vue'
export { default as RecolectorLayout } from './components/RecolectorLayout.vue'
export { default as SignaturePad } from './components/SignaturePad.vue'
export { useTurnoStore } from './stores/useTurnoStore'
export * from './service/recolectorApi'
export { useRecolectorPermissions } from './hooks/useRecolectorPermissions'
export { clientUuid } from './clientUuid'
export type * from './types/ruta'
export type * from './types/pickup'
