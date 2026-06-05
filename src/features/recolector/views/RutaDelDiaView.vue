<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { isAxiosError } from 'axios'
import RecolectorLayout from '../components/RecolectorLayout.vue'
import { getRouteToday } from '../service/recolectorApi'
import type { RouteToday } from '../types/ruta'

/**
 * F1 — Ruta del día del Recolector (SANA-4, US1). Primera iteración read-only online:
 * descarga la ruta publicada del día (GET /me/route-today) y la muestra en el celular,
 * con paradas en orden, ventana, tipos esperados y responsables. Distingue "no tenés
 * rutas hoy" (404) de "la descarga inicial requiere conexión" (sin red). La captura
 * offline y la sincronización llegan en iteraciones siguientes (US2/US3).
 */
defineOptions({ name: 'RutaDelDiaView' })

type ViewState = 'loading' | 'ready' | 'none' | 'offline' | 'error'

const state = ref<ViewState>('loading')
const data = ref<RouteToday | null>(null)

onMounted(async () => {
  try {
    data.value = await getRouteToday()
    state.value = 'ready'
  } catch (e) {
    if (isAxiosError(e)) {
      // Sin respuesta del server → no hay red: la descarga inicial requiere conexión.
      if (!e.response) state.value = 'offline'
      // 404 route.none_today → el chofer no tiene ruta asignada para hoy.
      else if (e.response.status === 404) state.value = 'none'
      else state.value = 'error'
    } else {
      state.value = 'error'
    }
  }
})
</script>

<template>
  <RecolectorLayout title="Mi ruta de hoy">
    <p v-if="state === 'loading'" data-test="ruta-loading" class="text-sm text-gray-500">
      Cargando tu ruta…
    </p>

    <div
      v-else-if="state === 'offline'"
      data-test="ruta-offline"
      class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
    >
      No hay conexión. La descarga inicial de la ruta requiere señal — conectate e intentá de nuevo.
    </div>

    <div
      v-else-if="state === 'none'"
      data-test="ruta-none"
      class="rounded-lg border border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-500"
    >
      No tenés rutas asignadas para hoy.
    </div>

    <div
      v-else-if="state === 'error'"
      data-test="ruta-error"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      No se pudo cargar tu ruta. Intentá de nuevo.
    </div>

    <div v-else-if="data" data-test="ruta-ready">
      <!-- Encabezado del turno -->
      <section class="mb-4 rounded-lg bg-white p-4 shadow-sm">
        <p class="text-xs uppercase tracking-wide text-gray-400">Turno</p>
        <p class="text-base font-semibold text-gray-900">{{ data.route.scheduled_at ?? '—' }}</p>
        <dl class="mt-2 space-y-0.5 text-sm text-gray-600">
          <div class="flex justify-between">
            <dt>Planta</dt>
            <dd class="font-medium text-gray-800">{{ data.route.plant?.name ?? '—' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt>Vehículo</dt>
            <dd class="font-medium text-gray-800">{{ data.route.vehicle?.plate ?? '—' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt>Paradas</dt>
            <dd class="font-medium text-gray-800">{{ data.route.stops.length }}</dd>
          </div>
        </dl>
      </section>

      <!-- Paradas en orden -->
      <ol class="space-y-3">
        <li
          v-for="stop in data.route.stops"
          :key="stop.uuid"
          data-test="ruta-stop"
          class="rounded-lg bg-white p-4 shadow-sm"
        >
          <div class="flex items-start gap-3">
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700"
            >
              {{ stop.sequence_order }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-gray-900">{{ stop.sucursal?.alias ?? 'Sucursal' }}</p>
              <p class="text-sm text-gray-500">{{ stop.sucursal?.address }}</p>
              <p v-if="stop.sucursal?.pickup_window" class="mt-1 text-xs text-gray-400">
                Ventana: {{ stop.sucursal.pickup_window }}
              </p>

              <div
                v-if="stop.sucursal?.expected_residue_types.length"
                class="mt-2 flex flex-wrap gap-1"
              >
                <span
                  v-for="rt in stop.sucursal.expected_residue_types"
                  :key="rt.uuid"
                  class="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
                >
                  {{ rt.code }}
                </span>
              </div>

              <p v-if="stop.sucursal?.responsibles.length" class="mt-2 text-xs text-gray-400">
                Firma: {{ stop.sucursal.responsibles.map((r) => r.name).join(', ') }}
              </p>
            </div>
          </div>
        </li>
      </ol>
    </div>
  </RecolectorLayout>
</template>
