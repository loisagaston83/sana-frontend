<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { getVehicle, createVehicle, updateVehicle } from '../service/vehiclesApi'
import type {
  AllowedState,
  VehicleCreatePayload,
  VehicleStatus,
  VehicleType,
  VehicleUpdatePayload,
} from '../types/vehicle'

defineOptions({ name: 'VehiculoFormView' })

// Formulario compartido de alta/edicion de vehiculo (U-1a Fase 2). Modo por uuid de
// la ruta. status editable solo en edicion (operacional). Maneja el 422 mapeando
// errores por campo (useApiFormErrors).
const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const TYPES: VehicleType[] = ['pickup', 'truck_small', 'truck_medium', 'truck_large']
const STATUSES: VehicleStatus[] = ['active', 'in_maintenance', 'retired']
const ALLOWED: AllowedState[] = ['solid', 'liquid', 'both']

const form = reactive({
  plate: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  vehicle_type: '' as VehicleType | '',
  max_capacity_kg: 0,
  allowed_states: [] as AllowedState[],
  caa_number: '',
  caa_expires_at: '',
  insurance_expires_at: '',
  vtv_expires_at: '',
  status: 'active' as VehicleStatus,
  notes: '',
})

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref(false)

onMounted(async () => {
  try {
    if (isEdit.value && uuid) {
      const v = await getVehicle(uuid)
      form.plate = v.plate
      form.brand = v.brand
      form.model = v.model
      form.year = v.year
      form.vehicle_type = v.vehicle_type
      form.max_capacity_kg = Number(v.max_capacity_kg)
      form.allowed_states = v.allowed_states ? [...v.allowed_states] : []
      form.caa_number = v.caa_number ?? ''
      form.caa_expires_at = v.caa_expires_at ?? ''
      form.insurance_expires_at = v.insurance_expires_at ?? ''
      form.vtv_expires_at = v.vtv_expires_at ?? ''
      form.status = v.status
      form.notes = v.notes ?? ''
    }
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
})

function nullable(value: string): string | null {
  return value.trim() === '' ? null : value
}

async function onSubmit(): Promise<void> {
  saving.value = true
  generalError.value = false
  clear()

  const base: VehicleCreatePayload = {
    plate: form.plate,
    brand: form.brand,
    model: form.model,
    year: form.year,
    vehicle_type: form.vehicle_type as VehicleType,
    max_capacity_kg: form.max_capacity_kg,
    allowed_states: form.allowed_states,
    caa_number: nullable(form.caa_number),
    caa_expires_at: nullable(form.caa_expires_at),
    insurance_expires_at: nullable(form.insurance_expires_at),
    vtv_expires_at: nullable(form.vtv_expires_at),
    notes: nullable(form.notes),
  }

  try {
    let saved
    if (isEdit.value && uuid) {
      const payload: VehicleUpdatePayload = { ...base, status: form.status }
      saved = await updateVehicle(uuid, payload)
    } else {
      saved = await createVehicle(base)
    }
    router.push(`/gestion/vehiculos/${saved.uuid}`)
  } catch (e) {
    if (!setFromError(e)) {
      generalError.value = true
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="vehiculo-form-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar vehiculo' : 'Nuevo vehiculo' }}
      </h1>
      <RouterLink
        to="/gestion/vehiculos"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="vehiculo-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="vehiculo-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form v-else class="mt-6 space-y-4" data-test="vehiculo-form" @submit.prevent="onSubmit">
      <p
        v-if="generalError"
        data-test="vehiculo-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        No se pudo guardar el vehiculo. Revisá los datos e intentá de nuevo.
      </p>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Patente" html-for="plate" :error="errors.plate" required>
          <input
            id="plate"
            v-model="form.plate"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Tipo" html-for="vehicle_type" :error="errors.vehicle_type" required>
          <select
            id="vehicle_type"
            v-model="form.vehicle_type"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí…</option>
            <option v-for="t in TYPES" :key="t" :value="t">{{ t }}</option>
          </select>
        </FormField>
        <FormField label="Marca" html-for="brand" :error="errors.brand" required>
          <input
            id="brand"
            v-model="form.brand"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Modelo" html-for="model" :error="errors.model" required>
          <input
            id="model"
            v-model="form.model"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Anio" html-for="year" :error="errors.year" required>
          <input
            id="year"
            v-model.number="form.year"
            type="number"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Capacidad (kg)"
          html-for="max_capacity_kg"
          :error="errors.max_capacity_kg"
          required
        >
          <input
            id="max_capacity_kg"
            v-model.number="form.max_capacity_kg"
            type="number"
            step="0.01"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="CAA (numero)" html-for="caa_number" :error="errors.caa_number">
          <input
            id="caa_number"
            v-model="form.caa_number"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="CAA vence" html-for="caa_expires_at" :error="errors.caa_expires_at">
          <input
            id="caa_expires_at"
            v-model="form.caa_expires_at"
            type="date"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Seguro vence"
          html-for="insurance_expires_at"
          :error="errors.insurance_expires_at"
        >
          <input
            id="insurance_expires_at"
            v-model="form.insurance_expires_at"
            type="date"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="VTV vence" html-for="vtv_expires_at" :error="errors.vtv_expires_at">
          <input
            id="vtv_expires_at"
            v-model="form.vtv_expires_at"
            type="date"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField v-if="isEdit" label="Estado" html-for="status" :error="errors.status" required>
          <select
            id="status"
            v-model="form.status"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option v-for="s in STATUSES" :key="s" :value="s">{{ s }}</option>
          </select>
        </FormField>
      </div>

      <FormField label="Estados permitidos" :error="errors.allowed_states">
        <div class="flex flex-wrap gap-3">
          <label v-for="a in ALLOWED" :key="a" class="flex items-center gap-1 text-sm">
            <input v-model="form.allowed_states" type="checkbox" :value="a" />
            {{ a }}
          </label>
        </div>
      </FormField>

      <FormField label="Notas" html-for="notes" :error="errors.notes">
        <textarea
          id="notes"
          v-model="form.notes"
          rows="3"
          class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        ></textarea>
      </FormField>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="saving"
          data-test="vehiculo-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
