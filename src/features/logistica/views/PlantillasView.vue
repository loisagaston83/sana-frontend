<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { listRouteTemplates } from '../service/routeTemplatesApi'
import type { RouteTemplateListItem } from '../types/routeTemplate'
import { formatWeekdays } from '../weekdays'

defineOptions({ name: 'PlantillasView' })

const router = useRouter()
const auth = useAuthStore()

const items = ref<RouteTemplateListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listRouteTemplates()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="plantillas-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Plantillas de ruta</h1>
      <RouterLink
        v-if="auth.can('route_template.create')"
        to="/planificacion/plantillas/nueva"
        data-test="plantilla-nueva-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nueva plantilla
      </RouterLink>
    </div>

    <p v-if="loading" data-test="plantillas-loading" class="mt-4 text-sm text-gray-500">
      Cargando plantillas...
    </p>

    <p
      v-else-if="error"
      data-test="plantillas-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar las plantillas. Intentá de nuevo.
    </p>

    <p
      v-else-if="items.length === 0"
      data-test="plantillas-empty"
      class="mt-4 text-sm text-gray-500"
    >
      No hay plantillas para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Nombre</th>
          <th class="py-2 pr-4 font-semibold">Planta</th>
          <th class="py-2 pr-4 font-semibold">Días</th>
          <th class="py-2 pr-4 font-semibold">Paradas</th>
          <th class="py-2 font-semibold">Activa</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="tpl in items"
          :key="tpl.uuid"
          data-test="plantilla-row"
          class="cursor-pointer border-b border-gray-100 hover:bg-gray-50"
          @click="router.push(`/planificacion/plantillas/${tpl.uuid}`)"
        >
          <td class="py-2 pr-4 text-gray-900">{{ tpl.name }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ tpl.plant?.name ?? '—' }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ formatWeekdays(tpl.recurrence.days_of_week) }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ tpl.stops_count }}</td>
          <td class="py-2 text-gray-600">{{ tpl.active ? 'Sí' : 'No' }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
