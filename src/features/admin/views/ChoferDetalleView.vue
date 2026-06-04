<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getDriver } from '../service/driversApi'
import type { DriverDetail } from '../types/driver'

defineOptions({ name: 'ChoferDetalleView' })

const auth = useAuthStore()

// Detalle read-only de un chofer (U-1a Fase 2). Fetch en onMounted por uuid de la
// ruta. 404 (uuid inexistente o de otro operador) cae en el estado de error. El
// boton "Editar" (gateado por can:driver.update) lo agrega el commit del formulario.
const route = useRoute()
const uuid = route.params.uuid as string

const driver = ref<DriverDetail | null>(null)
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    driver.value = await getDriver(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="chofer-detalle-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Detalle del chofer</h1>
      <div class="flex items-center gap-4">
        <RouterLink
          v-if="driver && auth.can('driver.update')"
          :to="`/gestion/choferes/${driver.uuid}/editar`"
          data-test="chofer-editar-link"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Editar
        </RouterLink>
        <RouterLink
          to="/gestion/choferes"
          class="text-sm text-gray-600 underline hover:text-gray-900"
          data-test="chofer-detalle-volver"
        >
          Volver al listado
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" data-test="chofer-detalle-loading" class="mt-4 text-sm text-gray-500">
      Cargando chofer...
    </p>

    <p
      v-else-if="error"
      data-test="chofer-detalle-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el chofer. Puede no existir o no pertenecer a este operador.
    </p>

    <dl
      v-else-if="driver"
      data-test="chofer-detalle-content"
      class="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2"
    >
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Nombre</dt>
        <dd class="text-sm text-gray-900">{{ driver.first_name }} {{ driver.last_name }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">DNI</dt>
        <dd class="text-sm text-gray-900">{{ driver.dni }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Telefono</dt>
        <dd class="text-sm text-gray-900">{{ driver.phone ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Estado</dt>
        <dd class="text-sm text-gray-900">{{ driver.status }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Licencia (clase)</dt>
        <dd class="text-sm text-gray-900">{{ driver.license_class }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Numero de licencia</dt>
        <dd class="text-sm text-gray-900">{{ driver.license_number }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Vencimiento licencia</dt>
        <dd class="text-sm text-gray-900">{{ driver.license_expires_at }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Zona preferida</dt>
        <dd class="text-sm text-gray-900">{{ driver.preferred_zone ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Cert. peligrosos</dt>
        <dd class="text-sm text-gray-900">{{ driver.hazardous_training_cert ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Vence cert. peligrosos</dt>
        <dd class="text-sm text-gray-900">{{ driver.hazardous_training_expires_at ?? '—' }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400">Dias libres</dt>
        <dd class="text-sm text-gray-900">
          {{ driver.weekly_days_off.length ? driver.weekly_days_off.join(', ') : '—' }}
        </dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400">Notas</dt>
        <dd class="text-sm text-gray-900">{{ driver.notes ?? '—' }}</dd>
      </div>
    </dl>
  </section>
</template>
