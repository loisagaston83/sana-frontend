<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

const router = useRouter()
const authStore = useAuthStore()

async function onLogout() {
  await authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <h1 class="text-xl font-bold text-gray-900">SANA</h1>
        <div class="flex items-center gap-4">
          <div v-if="authStore.user" class="text-right" data-test="home-user">
            <p class="text-sm font-medium text-gray-900">{{ authStore.user.name }}</p>
            <p class="text-xs text-gray-500">{{ authStore.user.email }}</p>
          </div>
          <button
            type="button"
            data-test="logout-button"
            class="rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
            @click="onLogout"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-5xl px-6 py-8">
      <section class="rounded-lg bg-white p-8 shadow" data-test="dashboard-placeholder">
        <h2 class="text-lg font-semibold text-gray-900">Panel</h2>
        <p class="mt-2 text-sm text-gray-500">Próximamente.</p>
      </section>
    </main>
  </div>
</template>
