import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { registerSW } from 'virtual:pwa-register'

import App from './App.vue'
import router from './router'

// Service worker de la PWA del Recolector (ADR-0006). autoUpdate: toma la versión nueva
// en cuanto está lista. En contextos no seguros (http://sanafront.sana.local) el
// navegador no registra el SW y esto es un no-op (ADR-0025).
registerSW({ immediate: true })

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)

app.use(pinia)
app.use(router)

app.mount('#app')
