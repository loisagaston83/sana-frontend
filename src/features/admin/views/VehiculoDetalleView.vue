<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getVehicle } from '../service/vehiclesApi'
import type { VehicleDetail } from '../types/vehicle'

defineOptions({ name: 'VehiculoDetalleView' })

const route = useRoute()
const auth = useAuthStore()
const uuid = route.params.uuid as string

const vehicle = ref<VehicleDetail | null>(null)
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    vehicle.value = await getVehicle(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="vehiculo-detalle-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Detalle del vehiculo</h1>
      <div class="flex items-center gap-4">
        <RouterLink
          v-if="vehicle && auth.can('vehicle.update')"
          :to="`/gestion/vehiculos/${vehicle.uuid}/editar`"
          data-test="vehiculo-editar-link"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Editar
        </RouterLink>
        <RouterLink
          to="/gestion/vehiculos"
          class="text-sm text-gray-600 underline hover:text-gray-900"
          data-test="vehiculo-detalle-volver"
        >
          Volver al listado
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" data-test="vehiculo-detalle-loading" class="mt-4 text-sm text-gray-500">
      Cargando vehiculo...
    </p>

    <p
      v-else-if="error"
      data-test="vehiculo-detalle-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el vehiculo. Puede no existir o no pertenecer a este operador.
    </p>

    <dl
      v-else-if="vehicle"
      data-test="vehiculo-detalle-content"
      class="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2"
    >
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Patente</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.plate }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Estado</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.status }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Marca</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.brand }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Modelo</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.model }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Anio</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.year }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Tipo</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.vehicle_type }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Capacidad (kg)</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.max_capacity_kg }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Estados permitidos</dt>
        <dd class="text-sm text-gray-900">
          {{ vehicle.allowed_states?.length ? vehicle.allowed_states.join(', ') : '—' }}
        </dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CAA (numero)</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.caa_number ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CAA vence</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.caa_expires_at ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Seguro vence</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.insurance_expires_at ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">VTV vence</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.vtv_expires_at ?? '—' }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400">Notas</dt>
        <dd class="text-sm text-gray-900">{{ vehicle.notes ?? '—' }}</dd>
      </div>
    </dl>
  </section>
</template>
