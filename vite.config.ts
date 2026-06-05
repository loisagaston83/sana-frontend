import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    // PWA del Recolector (ADR-0006, offline-first). Genera el service worker (Workbox)
    // y el manifest instalable. `disable` en vitest: no inyectar SW/virtual modules en
    // los tests. `injectRegister: false`: el registro lo hacemos a mano en main.ts.
    //
    // OJO (ADR-0025): el SW + la instalación + cookies Secure exigen HTTPS (excepción:
    // localhost). En el dev sobre http://sanafront.sana.local el SW NO se registra; la
    // validación offline real requiere un host TLS (túnel/mkcert) o localhost.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      disable: process.env.VITEST !== undefined,
      devOptions: { enabled: true },
      manifest: {
        name: 'SANA Recolector',
        short_name: 'SANA',
        description: 'Recolección de residuos especiales — app del Recolector',
        lang: 'es',
        theme_color: '#047857',
        background_color: '#f9fafb',
        display: 'standalone',
        start_url: '/recolector',
        scope: '/recolector',
        // TODO(assets): íconos PNG 192/512 + maskable (hoy reusa el favicon).
        icons: [{ src: '/favicon.ico', sizes: '64x64', type: 'image/x-icon' }],
      },
      workbox: {
        // El shell offline no debe interceptar la API: esas llamadas son online (o las
        // resuelve la cola Dexie del cliente), nunca el navigateFallback del SPA.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: 'sanafront.sana.local',
  },
})
