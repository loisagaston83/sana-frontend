<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

/**
 * Layout mobile-first dedicado del Recolector (ADR-0026), separado del AppShell de
 * back-office: una sola columna pensada para el celular del chofer, barra superior fija
 * con título y logout, y zona de contenido por slot. El título lo pasa cada vista.
 */
defineOptions({ name: 'RecolectorLayout' })

defineProps<{ title: string }>()

const router = useRouter()
const auth = useAuthStore()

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
        <button
          type="button"
          data-test="recolector-logout"
          class="rounded px-2 py-1 text-sm font-medium text-emerald-50 hover:bg-emerald-600"
          @click="logout"
        >
          Salir
        </button>
      </header>

      <main class="flex-1 px-4 py-4">
        <slot />
      </main>
    </div>
  </div>
</template>
