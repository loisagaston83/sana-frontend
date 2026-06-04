<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listVehicles } from '../service/vehiclesApi'
import type { VehicleListItem } from '../types/vehicle'

defineOptions({ name: 'VehiculosView' })

const router = useRouter()
const auth = useAuthStore()

// Estado local (patron UsuariosView/GeneradoresView): la vista hace el fetch en
// onMounted y maneja loading/error/items con refs. Sin store ni composable (U-1a
// read-only). La autorizacion ya esta gateada por la ruta (can:vehicle.view) y el
// sidebar; no se evalua permiso en el template.
const items = ref<VehicleListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listVehicles()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="vehiculos-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Vehiculos</h1>
      <RouterLink
        v-if="auth.can('vehicle.create')"
        to="/gestion/vehiculos/nuevo"
        data-test="vehiculo-nuevo-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nuevo vehiculo
      </RouterLink>
    </div>

    <p v-if="loading" data-test="vehiculos-loading" class="mt-4 text-sm text-gray-500">
      Cargando vehiculos...
    </p>

    <p
      v-else-if="error"
      data-test="vehiculos-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar los vehiculos. Intentá de nuevo.
    </p>

    <p
      v-else-if="items.length === 0"
      data-test="vehiculos-empty"
      class="mt-4 text-sm text-gray-500"
    >
      No hay vehiculos para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Patente</th>
          <th class="py-2 pr-4 font-semibold">Tipo</th>
          <th class="py-2 pr-4 font-semibold">Capacidad (kg)</th>
          <th class="py-2 font-semibold">Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="vehicle in items"
          :key="vehicle.uuid"
          data-test="vehiculo-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/gestion/vehiculos/${vehicle.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ vehicle.plate }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ vehicle.vehicle_type }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ vehicle.max_capacity_kg }}</td>
          <td class="py-2 text-gray-600">{{ vehicle.status }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
