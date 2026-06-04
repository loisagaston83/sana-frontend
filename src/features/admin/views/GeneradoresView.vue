<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listGenerators } from '../service/generatorsApi'
import type { GeneratorListItem } from '../types/generator'

defineOptions({ name: 'GeneradoresView' })

const router = useRouter()
const auth = useAuthStore()

// Estado local (patron UsuariosView): la vista hace el fetch en onMounted y maneja
// loading/error/items con refs. Sin store ni composable (U-1a read-only). La
// autorizacion ya esta gateada por la ruta (can:generator.view) y el sidebar; no se
// evalua permiso en el template.
const items = ref<GeneratorListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listGenerators()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="generadores-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Generadores</h1>
      <RouterLink
        v-if="auth.can('generator.create')"
        to="/gestion/generadores/nuevo"
        data-test="generador-nuevo-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nuevo generador
      </RouterLink>
    </div>

    <p v-if="loading" data-test="generadores-loading" class="mt-4 text-sm text-gray-500">
      Cargando generadores...
    </p>

    <p
      v-else-if="error"
      data-test="generadores-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar los generadores. Intentá de nuevo.
    </p>

    <p
      v-else-if="items.length === 0"
      data-test="generadores-empty"
      class="mt-4 text-sm text-gray-500"
    >
      No hay generadores para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Razón social</th>
          <th class="py-2 pr-4 font-semibold">CUIT</th>
          <th class="py-2 pr-4 font-semibold">Categoría</th>
          <th class="py-2 font-semibold">Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="generator in items"
          :key="generator.uuid"
          data-test="generador-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/gestion/generadores/${generator.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ generator.business_name }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ generator.cuit }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ generator.category }}</td>
          <td class="py-2 text-gray-600">{{ generator.status }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
