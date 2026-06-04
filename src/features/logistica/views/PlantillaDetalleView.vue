<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getRouteTemplate, deleteRouteTemplate } from '../service/routeTemplatesApi'
import type { RouteTemplateDetail } from '../types/routeTemplate'
import { formatWeekdays } from '../weekdays'

defineOptions({ name: 'PlantillaDetalleView' })

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const uuid = route.params.uuid as string

const item = ref<RouteTemplateDetail | null>(null)
const loading = ref(true)
const error = ref(false)
const deleting = ref(false)
const actionError = ref<string | null>(null)

const canEdit = computed(() => auth.can('route_template.update'))
const canDelete = computed(() => auth.can('route_template.delete'))

onMounted(async () => {
  try {
    item.value = await getRouteTemplate(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})

async function onDelete(): Promise<void> {
  if (deleting.value) return
  deleting.value = true
  actionError.value = null
  try {
    await deleteRouteTemplate(uuid)
    router.push('/planificacion/plantillas')
  } catch {
    actionError.value = 'No se pudo eliminar la plantilla. Intentá de nuevo.'
    deleting.value = false
  }
}
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="plantilla-detalle">
    <p v-if="loading" data-test="plantilla-detalle-loading" class="text-sm text-gray-500">
      Cargando plantilla...
    </p>

    <p
      v-else-if="error || !item"
      data-test="plantilla-detalle-error"
      class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar la plantilla.
    </p>

    <div v-else>
      <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold text-gray-900">{{ item.name }}</h1>
        <div class="flex gap-2">
          <RouterLink
            v-if="canEdit"
            :to="`/planificacion/plantillas/${uuid}/editar`"
            data-test="plantilla-editar"
            class="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Editar
          </RouterLink>
          <button
            v-if="canDelete"
            type="button"
            data-test="plantilla-eliminar"
            :disabled="deleting"
            class="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            @click="onDelete"
          >
            Eliminar
          </button>
        </div>
      </div>

      <p
        v-if="actionError"
        data-test="plantilla-accion-error"
        class="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ actionError }}
      </p>

      <dl class="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt class="text-gray-400">Planta destino</dt>
          <dd class="text-gray-900">{{ item.plant?.name ?? '—' }}</dd>
        </div>
        <div>
          <dt class="text-gray-400">Días</dt>
          <dd class="text-gray-900">{{ formatWeekdays(item.recurrence.days_of_week) }}</dd>
        </div>
        <div>
          <dt class="text-gray-400">Activa</dt>
          <dd class="text-gray-900">{{ item.active ? 'Sí' : 'No' }}</dd>
        </div>
      </dl>

      <h2 class="mt-8 text-sm font-semibold text-gray-900">Paradas</h2>
      <p
        v-if="item.stops.length === 0"
        data-test="plantilla-sin-paradas"
        class="mt-2 text-sm text-gray-500"
      >
        La plantilla no tiene paradas.
      </p>
      <ol v-else class="mt-2 space-y-1 text-sm">
        <li
          v-for="stop in item.stops"
          :key="stop.uuid"
          data-test="plantilla-parada"
          class="flex gap-3 border-b border-gray-100 py-2"
        >
          <span class="font-medium text-gray-400">{{ stop.sequence_order }}.</span>
          <span class="text-gray-900">{{ stop.sucursal?.alias ?? '—' }}</span>
        </li>
      </ol>
    </div>
  </section>
</template>
