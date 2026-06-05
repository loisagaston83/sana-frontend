<script setup lang="ts">
import { computed, onMounted } from 'vue'
import RecolectorLayout from '../components/RecolectorLayout.vue'
import { useTurnoStore } from '../stores/useTurnoStore'

/**
 * F1 — Ruta del día del Recolector (SANA-4, US1 + US3). Descarga la ruta publicada del
 * día (o la sirve desde cache si no hay señal) y la muestra con paradas en orden,
 * enlazadas a la captura (F2). Cada parada refleja su estado de sincronización
 * (sincronizada / pendiente / conflicto) y hay un banner si quedan capturas sin
 * sincronizar hace +24h (FR-012). Los datos viven en el turnoStore.
 */
defineOptions({ name: 'RutaDelDiaView' })

const turno = useTurnoStore()

onMounted(() => turno.load())

/** Paradas con su presentación de estado (calculado desde la cola de sync). */
const stopRows = computed(() =>
  turno.stops.map((stop) => {
    const status = turno.stopStatus(stop.uuid)
    const badge =
      status === 'synced'
        ? { icon: '✓', cls: 'bg-emerald-600 text-white', label: 'Sincronizada' }
        : status === 'conflict'
          ? { icon: '!', cls: 'bg-red-500 text-white', label: 'Conflicto' }
          : status
            ? { icon: '⏳', cls: 'bg-amber-400 text-amber-900', label: 'Pendiente' }
            : {
                icon: String(stop.sequence_order),
                cls: 'bg-emerald-100 text-emerald-700',
                label: '',
              }
    return { stop, badge }
  }),
)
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
      <!-- Banner: capturas sin sincronizar hace +24h (FR-012) -->
      <div
        v-if="turno.hasStaleUnsynced"
        data-test="ruta-stale-banner"
        class="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        Tenés recolecciones sin sincronizar hace más de 24 h. Buscá señal para subirlas.
      </div>

      <!-- Resumen de pendientes + sincronizar a mano -->
      <div
        v-if="turno.pendingCount > 0"
        data-test="ruta-pending-summary"
        class="mb-3 flex items-center justify-between rounded-lg bg-white px-4 py-2 text-sm shadow-sm"
      >
        <span class="text-gray-600">{{ turno.pendingCount }} sin sincronizar</span>
        <button
          type="button"
          :disabled="turno.syncing"
          data-test="ruta-sync"
          class="font-medium text-emerald-700 disabled:opacity-60"
          @click="turno.sync()"
        >
          {{ turno.syncing ? 'Sincronizando…' : 'Sincronizar ahora' }}
        </button>
      </div>

      <p v-if="turno.fromCache" class="mb-3 text-xs text-gray-400" data-test="ruta-from-cache">
        Mostrando la ruta guardada (sin conexión).
      </p>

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
        <li v-for="{ stop, badge } in stopRows" :key="stop.uuid">
          <RouterLink
            :to="`/recolector/parada/${stop.uuid}`"
            data-test="ruta-stop"
            class="block rounded-lg bg-white p-4 shadow-sm active:bg-gray-50"
          >
            <div class="flex items-start gap-3">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                :class="badge.cls"
              >
                {{ badge.icon }}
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

              <span v-if="badge.label" class="shrink-0 text-xs font-medium text-gray-500">
                {{ badge.label }}
              </span>
            </div>
          </RouterLink>
        </li>
      </ol>
    </div>
  </RecolectorLayout>
</template>
