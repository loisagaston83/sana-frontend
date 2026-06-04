<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getPlant } from '../service/plantsApi'
import type { PlantDetail } from '../types/plant'

defineOptions({ name: 'PlantaDetalleView' })

const route = useRoute()
const auth = useAuthStore()
const uuid = route.params.uuid as string

const plant = ref<PlantDetail | null>(null)
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    plant.value = await getPlant(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="planta-detalle-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Detalle de la planta</h1>
      <div class="flex items-center gap-4">
        <RouterLink
          v-if="plant && auth.can('plant.update')"
          :to="`/gestion/plantas/${plant.uuid}/editar`"
          data-test="planta-editar-link"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Editar
        </RouterLink>
        <RouterLink
          to="/gestion/plantas"
          class="text-sm text-gray-600 underline hover:text-gray-900"
          data-test="planta-detalle-volver"
        >
          Volver al listado
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" data-test="planta-detalle-loading" class="mt-4 text-sm text-gray-500">
      Cargando planta...
    </p>

    <p
      v-else-if="error"
      data-test="planta-detalle-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar la planta. Puede no existir o no pertenecer a este operador.
    </p>

    <dl
      v-else-if="plant"
      data-test="planta-detalle-content"
      class="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2"
    >
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Nombre</dt>
        <dd class="text-sm text-gray-900">{{ plant.name }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Activa</dt>
        <dd class="text-sm text-gray-900">{{ plant.active ? 'Sí' : 'No' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Calle</dt>
        <dd class="text-sm text-gray-900">{{ plant.address_street }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Numero</dt>
        <dd class="text-sm text-gray-900">{{ plant.address_number }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Ciudad</dt>
        <dd class="text-sm text-gray-900">{{ plant.address_city }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Provincia</dt>
        <dd class="text-sm text-gray-900">{{ plant.address_province }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Latitud</dt>
        <dd class="text-sm text-gray-900">{{ plant.latitude }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Longitud</dt>
        <dd class="text-sm text-gray-900">{{ plant.longitude }}</dd>
      </div>
    </dl>
  </section>
</template>
