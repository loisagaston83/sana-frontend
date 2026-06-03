<script setup lang="ts">
import { useRouter } from 'vue-router'

// name multi-palabra: el archivo es Forbidden403.vue (spec T020), pero
// vue/multi-word-component-names cuenta solo palabras alfabeticas ('403' no suma).
defineOptions({ name: 'ForbiddenView' })

const router = useRouter()

function volverAlInicio() {
  router.push('/')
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
        @click="volverAlInicio"
      >
        Volver al inicio
      </button>
    </section>
  </div>
</template>
