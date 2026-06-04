<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import {
  listPickupRequests,
  assignPickupRequest,
  cancelPickupRequest,
} from '../service/pickupRequestsApi'
import { listRoutes } from '../service/routesApi'
import type { PickupRequestListItem, PickupRequestStatus } from '../types/pickupRequest'
import type { RouteListItem } from '../types/route'

defineOptions({ name: 'SolicitudesView' })

const auth = useAuthStore()

const items = ref<PickupRequestListItem[]>([])
const routes = ref<RouteListItem[]>([])
const loading = ref(true)
const error = ref(false)

// Acciones inline (no hay endpoint de detalle): selección de ruta por solicitud +
// estado de pendiente/error global.
const assignSel = reactive<Record<string, string>>({})
const actionPending = ref(false)
const actionError = ref<string | null>(null)

const STATUS_LABELS: Record<PickupRequestStatus, string> = {
  pending: 'Pendiente',
  assigned: 'Asignada',
  cancelled: 'Cancelada',
}
const STATUS_BADGE: Record<PickupRequestStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  assigned: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-gray-200 text-gray-500',
}

onMounted(async () => {
  try {
    ;[items.value, routes.value] = await Promise.all([listPickupRequests(), listRoutes()])
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})

function replaceItem(updated: PickupRequestListItem): void {
  items.value = items.value.map((i) => (i.uuid === updated.uuid ? updated : i))
}

function errorMessage(e: unknown): string {
  const resp = (e as { response?: { data?: { message?: string } } }).response
  return resp?.data?.message ?? 'No se pudo completar la acción. Intentá de nuevo.'
}

async function onAssign(uuid: string): Promise<void> {
  const routeUuid = assignSel[uuid]
  if (!routeUuid || actionPending.value) return
  actionPending.value = true
  actionError.value = null
  try {
    replaceItem(await assignPickupRequest(uuid, routeUuid))
  } catch (e) {
    actionError.value = errorMessage(e)
  } finally {
    actionPending.value = false
  }
}

async function onCancel(uuid: string): Promise<void> {
  if (actionPending.value) return
  actionPending.value = true
  actionError.value = null
  try {
    replaceItem(await cancelPickupRequest(uuid))
  } catch (e) {
    actionError.value = errorMessage(e)
  } finally {
    actionPending.value = false
  }
}
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="solicitudes-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Solicitudes de recolección</h1>
      <RouterLink
        v-if="auth.can('pickup_request.create')"
        to="/planificacion/solicitudes/nueva"
        data-test="solicitud-nueva-link"
        class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
      >
        Nueva solicitud
      </RouterLink>
    </div>

    <p v-if="loading" data-test="solicitudes-loading" class="mt-4 text-sm text-gray-500">
      Cargando solicitudes...
    </p>

    <p
      v-else-if="error"
      data-test="solicitudes-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar las solicitudes. Intentá de nuevo.
    </p>

    <template v-else>
      <p
        v-if="actionError"
        data-test="solicitud-accion-error"
        class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ actionError }}
      </p>

      <p v-if="items.length === 0" data-test="solicitudes-empty" class="mt-4 text-sm text-gray-500">
        No hay solicitudes para mostrar.
      </p>

      <table v-else class="mt-4 w-full text-left text-sm">
        <thead>
          <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
            <th class="py-2 pr-4 font-semibold">Sucursal</th>
            <th class="py-2 pr-4 font-semibold">Urgencia</th>
            <th class="py-2 pr-4 font-semibold">Estado</th>
            <th class="py-2 font-semibold">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="req in items"
            :key="req.uuid"
            data-test="solicitud-row"
            class="border-b border-gray-100"
          >
            <td class="py-2 pr-4 text-gray-900">{{ req.sucursal?.alias ?? '—' }}</td>
            <td class="py-2 pr-4 text-gray-600">
              {{ req.urgency === 'urgent' ? 'Urgente' : 'Normal' }}
            </td>
            <td class="py-2 pr-4">
              <span
                class="rounded px-2 py-0.5 text-xs font-medium"
                :class="STATUS_BADGE[req.status]"
              >
                {{ STATUS_LABELS[req.status] }}
              </span>
            </td>
            <td class="py-2">
              <div class="flex items-center gap-2">
                <template v-if="req.status === 'pending' && auth.can('pickup_request.assign')">
                  <select
                    v-model="assignSel[req.uuid]"
                    data-test="solicitud-ruta-select"
                    class="rounded border border-gray-300 px-2 py-1 text-xs"
                  >
                    <option value="">Asignar a ruta…</option>
                    <option v-for="r in routes" :key="r.uuid" :value="r.uuid">
                      {{ r.scheduled_at }} ({{ r.plant?.name ?? '—' }})
                    </option>
                  </select>
                  <button
                    type="button"
                    data-test="solicitud-asignar"
                    :disabled="actionPending || !assignSel[req.uuid]"
                    class="rounded border border-gray-300 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    @click="onAssign(req.uuid)"
                  >
                    Asignar
                  </button>
                </template>
                <button
                  v-if="req.status !== 'cancelled' && auth.can('pickup_request.cancel')"
                  type="button"
                  data-test="solicitud-cancelar"
                  :disabled="actionPending"
                  class="rounded border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"
                  @click="onCancel(req.uuid)"
                >
                  Cancelar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </section>
</template>
