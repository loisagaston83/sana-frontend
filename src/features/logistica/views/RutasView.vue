<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listRoutes } from '../service/routesApi'
import type { RouteListItem } from '../types/route'
import { ROUTE_STATUS_BADGE, ROUTE_STATUS_LABELS } from '../routeStatus'

defineOptions({ name: 'RutasView' })

const router = useRouter()
const auth = useAuthStore()

// Mismo patrón que PlantasView/etc: fetch en onMounted, refs loading/error/items.
// La autorización ya está gateada por la ruta (can:route.view) y el sidebar.
const items = ref<RouteListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listRoutes()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="rutas-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Rutas</h1>
      <RouterLink
        v-if="auth.can('route.create')"
        to="/planificacion/rutas/nueva"
        data-test="ruta-nueva-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nueva ruta
      </RouterLink>
    </div>

    <p v-if="loading" data-test="rutas-loading" class="mt-4 text-sm text-gray-500">
      Cargando rutas...
    </p>

    <p
      v-else-if="error"
      data-test="rutas-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar las rutas. Intentá de nuevo.
    </p>

    <p v-else-if="items.length === 0" data-test="rutas-empty" class="mt-4 text-sm text-gray-500">
      No hay rutas para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Fecha</th>
          <th class="py-2 pr-4 font-semibold">Estado</th>
          <th class="py-2 pr-4 font-semibold">Planta</th>
          <th class="py-2 pr-4 font-semibold">Chofer</th>
          <th class="py-2 font-semibold">Paradas</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="route in items"
          :key="route.uuid"
          data-test="ruta-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/planificacion/rutas/${route.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ route.scheduled_at ?? '—' }}</td>
          <td class="py-2 pr-4">
            <span
              class="rounded px-2 py-0.5 text-xs font-medium"
              :class="ROUTE_STATUS_BADGE[route.status]"
            >
              {{ ROUTE_STATUS_LABELS[route.status] }}
            </span>
          </td>
          <td class="py-2 pr-4 text-gray-600">{{ route.plant?.name ?? '—' }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ route.driver?.name ?? 'Sin asignar' }}</td>
          <td class="py-2 text-gray-600">{{ route.stops_count }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
