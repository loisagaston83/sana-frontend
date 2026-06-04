<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listDrivers } from '../service/driversApi'
import type { DriverListItem } from '../types/driver'

defineOptions({ name: 'ChoferesView' })

const router = useRouter()
const auth = useAuthStore()

// Estado local (patron UsuariosView/GeneradoresView/VehiculosView): fetch en
// onMounted, refs loading/error/items. Sin store ni composable (U-1a read-only). La
// autorizacion ya esta gateada por la ruta (can:driver.view) y el sidebar.
const items = ref<DriverListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listDrivers()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="choferes-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Choferes</h1>
      <RouterLink
        v-if="auth.can('driver.create')"
        to="/gestion/choferes/nuevo"
        data-test="chofer-nuevo-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nuevo chofer
      </RouterLink>
    </div>

    <p v-if="loading" data-test="choferes-loading" class="mt-4 text-sm text-gray-500">
      Cargando choferes...
    </p>

    <p
      v-else-if="error"
      data-test="choferes-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar los choferes. Intentá de nuevo.
    </p>

    <p v-else-if="items.length === 0" data-test="choferes-empty" class="mt-4 text-sm text-gray-500">
      No hay choferes para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Nombre</th>
          <th class="py-2 pr-4 font-semibold">DNI</th>
          <th class="py-2 pr-4 font-semibold">Licencia</th>
          <th class="py-2 pr-4 font-semibold">Vence</th>
          <th class="py-2 font-semibold">Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="driver in items"
          :key="driver.uuid"
          data-test="chofer-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/gestion/choferes/${driver.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ driver.last_name }}, {{ driver.first_name }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ driver.dni }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ driver.license_class }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ driver.license_expires_at }}</td>
          <td class="py-2 text-gray-600">{{ driver.status }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
