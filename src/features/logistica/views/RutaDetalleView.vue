<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getRoute, publishRoute, closeRoute, deleteRoute } from '../service/routesApi'
import type { RouteDetail } from '../types/route'
import { ROUTE_STATUS_BADGE, ROUTE_STATUS_LABELS } from '../routeStatus'

defineOptions({ name: 'RutaDetalleView' })

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const uuid = route.params.uuid as string

const item = ref<RouteDetail | null>(null)
const loading = ref(true)
const error = ref(false)

// Estado de la acción de transición (publish/close): feedback y bloqueo de doble click.
const actionPending = ref(false)
const actionError = ref<string | null>(null)

const canPublish = computed(() => item.value?.status === 'draft' && auth.can('route.publish'))
const canClose = computed(() => item.value?.status === 'completed' && auth.can('route.close'))
const canEdit = computed(() => item.value?.status === 'draft' && auth.can('route.update'))
const canDelete = computed(() => item.value?.status === 'draft' && auth.can('route.delete'))

onMounted(async () => {
  try {
    item.value = await getRoute(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})

/** Extrae el `message` del envelope { code, message } que devuelve el back en 4xx. */
function actionErrorMessage(e: unknown): string {
  const resp = (e as { response?: { data?: { message?: string } } }).response
  return resp?.data?.message ?? 'No se pudo completar la acción. Intentá de nuevo.'
}

async function runTransition(action: (uuid: string) => Promise<RouteDetail>): Promise<void> {
  if (actionPending.value) return
  actionPending.value = true
  actionError.value = null
  try {
    item.value = await action(uuid)
  } catch (e) {
    actionError.value = actionErrorMessage(e)
  } finally {
    actionPending.value = false
  }
}

async function onDelete(): Promise<void> {
  if (actionPending.value) return
  actionPending.value = true
  actionError.value = null
  try {
    await deleteRoute(uuid)
    router.push('/planificacion/rutas')
  } catch (e) {
    actionError.value = actionErrorMessage(e)
    actionPending.value = false
  }
}
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="ruta-detalle">
    <p v-if="loading" data-test="ruta-detalle-loading" class="text-sm text-gray-500">
      Cargando ruta...
    </p>

    <p
      v-else-if="error || !item"
      data-test="ruta-detalle-error"
      class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar la ruta.
    </p>

    <div v-else>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h1 class="text-lg font-semibold text-gray-900">
            Ruta del {{ item.scheduled_at ?? '—' }}
          </h1>
          <span
            class="rounded px-2 py-0.5 text-xs font-medium"
            :class="ROUTE_STATUS_BADGE[item.status]"
            data-test="ruta-estado"
          >
            {{ ROUTE_STATUS_LABELS[item.status] }}
          </span>
        </div>
        <div class="flex gap-2">
          <RouterLink
            v-if="canEdit"
            :to="`/planificacion/rutas/${uuid}/editar`"
            data-test="ruta-editar"
            class="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Editar
          </RouterLink>
          <button
            v-if="canDelete"
            type="button"
            data-test="ruta-eliminar"
            :disabled="actionPending"
            class="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            @click="onDelete"
          >
            Eliminar
          </button>
          <button
            v-if="canPublish"
            type="button"
            data-test="ruta-publicar"
            :disabled="actionPending"
            class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            @click="runTransition(publishRoute)"
          >
            Publicar
          </button>
          <button
            v-if="canClose"
            type="button"
            data-test="ruta-cerrar"
            :disabled="actionPending"
            class="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            @click="runTransition(closeRoute)"
          >
            Cerrar
          </button>
        </div>
      </div>

      <p
        v-if="actionError"
        data-test="ruta-accion-error"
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
          <dt class="text-gray-400">Chofer</dt>
          <dd class="text-gray-900">{{ item.driver?.name ?? 'Sin asignar' }}</dd>
        </div>
        <div>
          <dt class="text-gray-400">Vehículo</dt>
          <dd class="text-gray-900">{{ item.vehicle?.plate ?? 'Sin asignar' }}</dd>
        </div>
        <div>
          <dt class="text-gray-400">Origen</dt>
          <dd class="text-gray-900">{{ item.from_template ? 'Plantilla' : 'Ad-hoc' }}</dd>
        </div>
      </dl>

      <h2 class="mt-8 text-sm font-semibold text-gray-900">Paradas</h2>
      <p
        v-if="item.stops.length === 0"
        data-test="ruta-sin-paradas"
        class="mt-2 text-sm text-gray-500"
      >
        La ruta no tiene paradas.
      </p>
      <ol v-else class="mt-2 space-y-1 text-sm">
        <li
          v-for="stop in item.stops"
          :key="stop.uuid"
          data-test="ruta-parada"
          class="flex gap-3 border-b border-gray-100 py-2"
        >
          <span class="font-medium text-gray-400">{{ stop.sequence_order }}.</span>
          <span class="text-gray-900">{{ stop.sucursal?.alias ?? '—' }}</span>
          <span v-if="stop.sucursal?.pickup_window" class="text-gray-500">
            ({{ stop.sucursal.pickup_window }})
          </span>
        </li>
      </ol>
    </div>
  </section>
</template>
