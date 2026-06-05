<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { useTurnoStore } from '../stores/useTurnoStore'

/**
 * Layout mobile-first dedicado del Recolector (ADR-0026), separado del AppShell de
 * back-office. Además de la barra superior con título y logout, es el punto único donde
 * se dispara la sincronización de la cola offline (US3): al montar y cada vez que vuelve
 * la conexión (evento 'online'). Muestra un indicador de pendientes / sin conexión.
 */
defineOptions({ name: 'RecolectorLayout' })

defineProps<{ title: string }>()

const router = useRouter()
const auth = useAuthStore()
const turno = useTurnoStore()

const online = ref(navigator.onLine)

function onOnline(): void {
  online.value = true
  void turno.sync()
}

function onOffline(): void {
  online.value = false
}

onMounted(() => {
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  if (online.value) void turno.sync()
})

onUnmounted(() => {
  window.removeEventListener('online', onOnline)
  window.removeEventListener('offline', onOffline)
})

async function logout(): Promise<void> {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-100" data-test="recolector-layout">
    <div class="mx-auto flex min-h-screen max-w-md flex-col bg-gray-50 shadow-sm">
      <header
        class="sticky top-0 z-10 flex items-center justify-between bg-emerald-700 px-4 py-3 text-white"
      >
        <h1 class="text-base font-semibold">{{ title }}</h1>
        <div class="flex items-center gap-3">
          <span
            v-if="!online"
            data-test="recolector-offline-badge"
            class="rounded bg-amber-400 px-2 py-0.5 text-xs font-medium text-amber-900"
          >
            Sin conexión
          </span>
          <span
            v-else-if="turno.pendingCount > 0"
            data-test="recolector-pending-badge"
            class="rounded bg-emerald-900/40 px-2 py-0.5 text-xs font-medium text-emerald-50"
          >
            {{ turno.syncing ? 'Sincronizando…' : `${turno.pendingCount} sin sincronizar` }}
          </span>
          <button
            type="button"
            data-test="recolector-logout"
            class="rounded px-2 py-1 text-sm font-medium text-emerald-50 hover:bg-emerald-600"
            @click="logout"
          >
            Salir
          </button>
        </div>
      </header>

      <main class="flex-1 px-4 py-4">
        <slot />
      </main>
    </div>
  </div>
</template>
