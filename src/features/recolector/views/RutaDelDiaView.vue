<script setup lang="ts">
import { onMounted } from 'vue'
import RecolectorLayout from '../components/RecolectorLayout.vue'
import { useTurnoStore } from '../stores/useTurnoStore'

/**
 * F1 — Ruta del día del Recolector (SANA-4, US1). Descarga la ruta publicada del día y
 * la muestra en el celular, con paradas en orden enlazadas a la pantalla de captura
 * (US2). Distingue "no tenés rutas hoy" (404) de "la descarga inicial requiere conexión"
 * (sin red). Los datos viven en el turnoStore para compartirse con la vista de parada.
 */
defineOptions({ name: 'RutaDelDiaView' })

const turno = useTurnoStore()

onMounted(() => turno.load())
</script>

<template>
  <RecolectorLayout title="Mi ruta de hoy">
    <p v-if="turno.loadState === 'loading'" data-test="ruta-loading" class="text-sm text-gray-500">
      Cargando tu ruta…
    </p>

    <div
      v-else-if="turno.loadState === 'offline'"
      data-test="ruta-offline"
      class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
    >
      No hay conexión. La descarga inicial de la ruta requiere señal — conectate e intentá de nuevo.
    </div>

    <div
      v-else-if="turno.loadState === 'none'"
      data-test="ruta-none"
      class="rounded-lg border border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-500"
    >
      No tenés rutas asignadas para hoy.
    </div>

    <div
      v-else-if="turno.loadState === 'error'"
      data-test="ruta-error"
      class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      No se pudo cargar tu ruta. Intentá de nuevo.
    </div>

    <div v-else-if="turno.routeToday" data-test="ruta-ready">
      <!-- Encabezado del turno -->
      <section class="mb-4 rounded-lg bg-white p-4 shadow-sm">
        <p class="text-xs uppercase tracking-wide text-gray-400">Turno</p>
        <p class="text-base font-semibold text-gray-900">
          {{ turno.routeToday.route.scheduled_at ?? '—' }}
        </p>
        <dl class="mt-2 space-y-0.5 text-sm text-gray-600">
          <div class="flex justify-between">
            <dt>Planta</dt>
            <dd class="font-medium text-gray-800">
              {{ turno.routeToday.route.plant?.name ?? '—' }}
            </dd>
          </div>
          <div class="flex justify-between">
            <dt>Vehículo</dt>
            <dd class="font-medium text-gray-800">
              {{ turno.routeToday.route.vehicle?.plate ?? '—' }}
            </dd>
          </div>
          <div class="flex justify-between">
            <dt>Paradas</dt>
            <dd class="font-medium text-gray-800">{{ turno.stops.length }}</dd>
          </div>
        </dl>
      </section>

      <!-- Paradas en orden (cada una enlaza a su captura) -->
      <ol class="space-y-3">
        <li v-for="stop in turno.stops" :key="stop.uuid">
          <RouterLink
            :to="`/recolector/parada/${stop.uuid}`"
            data-test="ruta-stop"
            class="block rounded-lg bg-white p-4 shadow-sm active:bg-gray-50"
          >
            <div class="flex items-start gap-3">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                :class="
                  turno.isCompleted(stop.uuid)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-100 text-emerald-700'
                "
              >
                {{ turno.isCompleted(stop.uuid) ? '✓' : stop.sequence_order }}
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
              </div>

              <span
                v-if="turno.isCompleted(stop.uuid)"
                class="shrink-0 text-xs font-medium text-emerald-600"
              >
                Completada
              </span>
            </div>
          </RouterLink>
        </li>
      </ol>
    </div>
  </RecolectorLayout>
</template>
