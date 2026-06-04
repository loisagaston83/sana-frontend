<script setup lang="ts">
import { reactive, ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { getDriver, createDriver, updateDriver } from '../service/driversApi'
import { listUsers } from '../service/usersApi'
import type { UserListItem } from '../types/user'
import type {
  DriverCreatePayload,
  DriverStatus,
  DriverUpdatePayload,
  WeekDay,
} from '../types/driver'

defineOptions({ name: 'ChoferFormView' })

// Formulario compartido de alta/edicion de chofer (U-1a Fase 2). El modo se deduce
// del uuid de la ruta: presente -> edicion; ausente -> alta. Maneja el 422 del back
// mapeando errores por campo (useApiFormErrors). En alta carga el selector de
// personas (usuarios miembros activos via GET /users); la persona es inmutable en
// edicion (user_uuid no se envia en update).
const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const DAYS: Array<{ value: WeekDay; label: string }> = [
  { value: 'monday', label: 'Lunes' },
  { value: 'tuesday', label: 'Martes' },
  { value: 'wednesday', label: 'Miercoles' },
  { value: 'thursday', label: 'Jueves' },
  { value: 'friday', label: 'Viernes' },
  { value: 'saturday', label: 'Sabado' },
  { value: 'sunday', label: 'Domingo' },
]

const form = reactive({
  user_uuid: '',
  first_name: '',
  last_name: '',
  dni: '',
  phone: '',
  license_number: '',
  license_class: '',
  license_expires_at: '',
  hazardous_training_cert: '',
  hazardous_training_expires_at: '',
  preferred_zone: '',
  weekly_days_off: [] as WeekDay[],
  status: 'active' as DriverStatus,
  notes: '',
})

const users = ref<UserListItem[]>([])
const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref(false)

// UX: al elegir la persona en el ALTA, pre-carga nombre/apellido desde users.name
// (heuristica: primer token = nombre, resto = apellido). Editable -> el admin puede
// corregir nombres compuestos. No aplica en edicion (la persona es inmutable y los
// datos del legajo vienen del registro cargado; ademas alli no se carga `users`).
watch(
  () => form.user_uuid,
  (selectedUuid) => {
    if (isEdit.value || !selectedUuid) {
      return
    }
    const selected = users.value.find((u) => u.uuid === selectedUuid)
    if (!selected) {
      return
    }
    const parts = selected.name.trim().split(/\s+/)
    form.first_name = parts[0] ?? ''
    form.last_name = parts.slice(1).join(' ')
  },
)

onMounted(async () => {
  try {
    if (isEdit.value && uuid) {
      const d = await getDriver(uuid)
      form.user_uuid = d.user_uuid ?? ''
      form.first_name = d.first_name
      form.last_name = d.last_name
      form.dni = d.dni
      form.phone = d.phone ?? ''
      form.license_number = d.license_number
      form.license_class = d.license_class
      form.license_expires_at = d.license_expires_at
      form.hazardous_training_cert = d.hazardous_training_cert ?? ''
      form.hazardous_training_expires_at = d.hazardous_training_expires_at ?? ''
      form.preferred_zone = d.preferred_zone ?? ''
      form.weekly_days_off = [...d.weekly_days_off]
      form.status = d.status
      form.notes = d.notes ?? ''
    } else {
      users.value = await listUsers()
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

  try {
    let saved
    if (isEdit.value && uuid) {
      const payload: DriverUpdatePayload = {
        first_name: form.first_name,
        last_name: form.last_name,
        dni: form.dni,
        phone: nullable(form.phone),
        license_number: form.license_number,
        license_class: form.license_class,
        license_expires_at: form.license_expires_at,
        hazardous_training_cert: nullable(form.hazardous_training_cert),
        hazardous_training_expires_at: nullable(form.hazardous_training_expires_at),
        preferred_zone: nullable(form.preferred_zone),
        weekly_days_off: form.weekly_days_off,
        status: form.status,
        notes: nullable(form.notes),
      }
      saved = await updateDriver(uuid, payload)
    } else {
      const payload: DriverCreatePayload = {
        user_uuid: form.user_uuid,
        first_name: form.first_name,
        last_name: form.last_name,
        dni: form.dni,
        phone: nullable(form.phone),
        license_number: form.license_number,
        license_class: form.license_class,
        license_expires_at: form.license_expires_at,
        hazardous_training_cert: nullable(form.hazardous_training_cert),
        hazardous_training_expires_at: nullable(form.hazardous_training_expires_at),
        preferred_zone: nullable(form.preferred_zone),
        weekly_days_off: form.weekly_days_off,
        notes: nullable(form.notes),
      }
      saved = await createDriver(payload)
    }
    router.push(`/gestion/choferes/${saved.uuid}`)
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
  <section class="rounded-lg bg-white p-8 shadow" data-test="chofer-form-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar chofer' : 'Nuevo chofer' }}
      </h1>
      <RouterLink
        to="/gestion/choferes"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="chofer-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="chofer-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form v-else class="mt-6 space-y-4" data-test="chofer-form" @submit.prevent="onSubmit">
      <p
        v-if="generalError"
        data-test="chofer-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        No se pudo guardar el chofer. Revisá los datos e intentá de nuevo.
      </p>

      <FormField
        v-if="!isEdit"
        label="Persona (usuario)"
        html-for="user_uuid"
        :error="errors.user_uuid"
        required
      >
        <select
          id="user_uuid"
          v-model="form.user_uuid"
          class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="" disabled>Elegí un usuario…</option>
          <option v-for="u in users" :key="u.uuid" :value="u.uuid">
            {{ u.name }} ({{ u.email }})
          </option>
        </select>
      </FormField>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Nombre" html-for="first_name" :error="errors.first_name" required>
          <input
            id="first_name"
            v-model="form.first_name"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Apellido" html-for="last_name" :error="errors.last_name" required>
          <input
            id="last_name"
            v-model="form.last_name"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="DNI" html-for="dni" :error="errors.dni" required>
          <input
            id="dni"
            v-model="form.dni"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Telefono" html-for="phone" :error="errors.phone">
          <input
            id="phone"
            v-model="form.phone"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Numero de licencia"
          html-for="license_number"
          :error="errors.license_number"
          required
        >
          <input
            id="license_number"
            v-model="form.license_number"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Clase de licencia"
          html-for="license_class"
          :error="errors.license_class"
          required
        >
          <input
            id="license_class"
            v-model="form.license_class"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Vencimiento licencia"
          html-for="license_expires_at"
          :error="errors.license_expires_at"
          required
        >
          <input
            id="license_expires_at"
            v-model="form.license_expires_at"
            type="date"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Zona preferida" html-for="preferred_zone" :error="errors.preferred_zone">
          <input
            id="preferred_zone"
            v-model="form.preferred_zone"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Cert. peligrosos"
          html-for="hazardous_training_cert"
          :error="errors.hazardous_training_cert"
        >
          <input
            id="hazardous_training_cert"
            v-model="form.hazardous_training_cert"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Vence cert. peligrosos"
          html-for="hazardous_training_expires_at"
          :error="errors.hazardous_training_expires_at"
        >
          <input
            id="hazardous_training_expires_at"
            v-model="form.hazardous_training_expires_at"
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
            <option value="active">active</option>
            <option value="on_leave">on_leave</option>
            <option value="inactive">inactive</option>
          </select>
        </FormField>
      </div>

      <FormField label="Dias libres" :error="errors.weekly_days_off">
        <div class="flex flex-wrap gap-3">
          <label v-for="day in DAYS" :key="day.value" class="flex items-center gap-1 text-sm">
            <input v-model="form.weekly_days_off" type="checkbox" :value="day.value" />
            {{ day.label }}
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
          data-test="chofer-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
