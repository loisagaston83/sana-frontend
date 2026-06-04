<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { listPlants } from '@/features/admin/service/plantsApi'
import { listDrivers } from '@/features/admin/service/driversApi'
import { listVehicles } from '@/features/admin/service/vehiclesApi'
import type { PlantListItem } from '@/features/admin/types/plant'
import type { DriverListItem } from '@/features/admin/types/driver'
import type { VehicleListItem } from '@/features/admin/types/vehicle'
import StopPicker from '../components/StopPicker.vue'
import { getRoute, createRoute, updateRoute, syncRouteStops } from '../service/routesApi'
import type { RouteCreatePayload, RouteStopPayload, StopDraft } from '../types/route'

defineOptions({ name: 'RutaFormView' })

// Alta/edición de ruta. Modo por uuid de la ruta. La edición sólo es válida en draft;
// si no, el back responde route.locked (422) y se muestra como error general.
const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const form = reactive({
  plant_uuid: '',
  scheduled_at: '',
  driver_uuid: '',
  vehicle_uuid: '',
  notes: '',
})
const stops = ref<StopDraft[]>([])

const plants = ref<PlantListItem[]>([])
const drivers = ref<DriverListItem[]>([])
const vehicles = ref<VehicleListItem[]>([])

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref<string | null>(null)

onMounted(async () => {
  try {
    ;[plants.value, drivers.value, vehicles.value] = await Promise.all([
      listPlants(),
      listDrivers(),
      listVehicles(),
    ])

    if (isEdit.value && uuid) {
      const r = await getRoute(uuid)
      form.plant_uuid = r.plant?.uuid ?? ''
      form.scheduled_at = r.scheduled_at ?? ''
      form.driver_uuid = r.driver?.uuid ?? ''
      form.vehicle_uuid = r.vehicle?.uuid ?? ''
      form.notes = r.notes ?? ''
      stops.value = r.stops
        .filter((s) => s.sucursal !== null)
        .map((s) => ({
          sucursal_uuid: s.sucursal!.uuid,
          alias: s.sucursal!.alias,
          sequence_order: s.sequence_order,
        }))
    }
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
})

function stopsPayload(): RouteStopPayload[] {
  return stops.value.map((s) => ({
    sucursal_uuid: s.sucursal_uuid,
    sequence_order: s.sequence_order,
  }))
}

/** Mensaje del envelope { code, message } del back (4xx no-validación). */
function messageOf(e: unknown): string {
  const resp = (e as { response?: { data?: { message?: string } } }).response
  return resp?.data?.message ?? 'No se pudo guardar la ruta. Revisá los datos e intentá de nuevo.'
}

async function onSubmit(): Promise<void> {
  saving.value = true
  generalError.value = null
  clear()

  try {
    if (isEdit.value && uuid) {
      await updateRoute(uuid, {
        plant_uuid: form.plant_uuid,
        scheduled_at: form.scheduled_at,
        driver_uuid: form.driver_uuid || null,
        vehicle_uuid: form.vehicle_uuid || null,
        notes: form.notes || null,
      })
      await syncRouteStops(uuid, stopsPayload())
      router.push(`/planificacion/rutas/${uuid}`)
    } else {
      const payload: RouteCreatePayload = {
        plant_uuid: form.plant_uuid,
        scheduled_at: form.scheduled_at,
        driver_uuid: form.driver_uuid || undefined,
        vehicle_uuid: form.vehicle_uuid || undefined,
        notes: form.notes || undefined,
        stops: stopsPayload(),
      }
      const saved = await createRoute(payload)
      router.push(`/planificacion/rutas/${saved.uuid}`)
    }
  } catch (e) {
    if (!setFromError(e)) {
      generalError.value = messageOf(e)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="ruta-form">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar ruta' : 'Nueva ruta' }}
      </h1>
      <RouterLink
        to="/planificacion/rutas"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="ruta-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="ruta-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form v-else class="mt-6 space-y-4" data-test="ruta-form-element" @submit.prevent="onSubmit">
      <p
        v-if="generalError"
        data-test="ruta-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ generalError }}
      </p>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Planta destino" html-for="plant_uuid" :error="errors.plant_uuid" required>
          <select
            id="plant_uuid"
            v-model="form.plant_uuid"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Elegí una planta…</option>
            <option v-for="p in plants" :key="p.uuid" :value="p.uuid">{{ p.name }}</option>
          </select>
        </FormField>

        <FormField label="Fecha" html-for="scheduled_at" :error="errors.scheduled_at" required>
          <input
            id="scheduled_at"
            v-model="form.scheduled_at"
            type="date"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField label="Chofer" html-for="driver_uuid" :error="errors.driver_uuid">
          <select
            id="driver_uuid"
            v-model="form.driver_uuid"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Sin asignar</option>
            <option v-for="d in drivers" :key="d.uuid" :value="d.uuid">
              {{ d.first_name }} {{ d.last_name }}
            </option>
          </select>
        </FormField>

        <FormField label="Vehículo" html-for="vehicle_uuid" :error="errors.vehicle_uuid">
          <select
            id="vehicle_uuid"
            v-model="form.vehicle_uuid"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Sin asignar</option>
            <option v-for="v in vehicles" :key="v.uuid" :value="v.uuid">
              {{ v.plate }} — {{ v.brand }}
            </option>
          </select>
        </FormField>
      </div>

      <FormField label="Notas" html-for="notes" :error="errors.notes">
        <textarea
          id="notes"
          v-model="form.notes"
          rows="2"
          class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </FormField>

      <FormField label="Paradas" :error="errors.stops">
        <StopPicker v-model="stops" />
      </FormField>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="saving"
          data-test="ruta-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
