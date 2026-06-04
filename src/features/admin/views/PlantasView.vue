<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listPlants } from '../service/plantsApi'
import type { PlantListItem } from '../types/plant'

defineOptions({ name: 'PlantasView' })

const router = useRouter()
const auth = useAuthStore()

// Estado local (patron UsuariosView/GeneradoresView/VehiculosView/ChoferesView):
// fetch en onMounted, refs loading/error/items. Sin store ni composable (U-1a
// read-only). La autorizacion ya esta gateada por la ruta (can:plant.view) y el sidebar.
const items = ref<PlantListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listPlants()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="plantas-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Plantas</h1>
      <RouterLink
        v-if="auth.can('plant.create')"
        to="/gestion/plantas/nuevo"
        data-test="planta-nuevo-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nueva planta
      </RouterLink>
    </div>

    <p v-if="loading" data-test="plantas-loading" class="mt-4 text-sm text-gray-500">
      Cargando plantas...
    </p>

    <p
      v-else-if="error"
      data-test="plantas-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar las plantas. Intentá de nuevo.
    </p>

    <p v-else-if="items.length === 0" data-test="plantas-empty" class="mt-4 text-sm text-gray-500">
      No hay plantas para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Nombre</th>
          <th class="py-2 pr-4 font-semibold">Ciudad</th>
          <th class="py-2 pr-4 font-semibold">Provincia</th>
          <th class="py-2 font-semibold">Activa</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="plant in items"
          :key="plant.uuid"
          data-test="planta-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/gestion/plantas/${plant.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ plant.name }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ plant.address_city }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ plant.address_province }}</td>
          <td class="py-2 text-gray-600">{{ plant.active ? 'Sí' : 'No' }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
