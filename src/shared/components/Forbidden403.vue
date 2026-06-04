<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

// name multi-palabra: el archivo es Forbidden403.vue (spec T020), pero
// vue/multi-word-component-names cuenta solo palabras alfabeticas ('403' no suma).
defineOptions({ name: 'ForbiddenView' })

const router = useRouter()
const auth = useAuthStore()

// El boton cierra sesion (no rebota a '/'): para un super-admin sin operador
// activo, '/' exige user.view -> guard -> /403 de nuevo (dead-end loop). Mismo
// patron que AppShell.onLogout: logout best-effort y luego a /login.
async function onLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center bg-gray-100"
    data-test="forbidden-403"
  >
    <section class="rounded-lg bg-white p-8 text-center shadow">
      <p class="text-5xl font-bold text-gray-900">403</p>
      <h1 class="mt-2 text-lg font-semibold text-gray-900">
        No tenés permiso para ver esta sección
      </h1>
      <p class="mt-2 text-sm text-gray-500">
        Si pensás que es un error, pedile acceso a quien administra tu cuenta.
      </p>
      <button
        type="button"
        data-test="forbidden-back"
        class="mt-6 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        @click="onLogout"
      >
        Cerrar sesión
      </button>
    </section>
  </div>
</template>
