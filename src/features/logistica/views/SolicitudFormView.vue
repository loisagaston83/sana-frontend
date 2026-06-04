<script setup lang="ts">
import { reactive, ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { listGenerators } from '@/features/admin/service/generatorsApi'
import type { GeneratorListItem } from '@/features/admin/types/generator'
import { listSucursalesByGenerator } from '../service/sucursalesApi'
import type { SucursalListItem } from '../types/sucursal'
import { createPickupRequest } from '../service/pickupRequestsApi'
import type { PickupRequestCreatePayload } from '../types/pickupRequest'

defineOptions({ name: 'SolicitudFormView' })

const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

// generatorUuid es sólo para filtrar sucursales; el payload lleva sucursal_uuid.
const form = reactive({
  generator_uuid: '',
  sucursal_uuid: '',
  urgency: 'normal' as 'normal' | 'urgent',
  preferred_window: '',
  notes: '',
})

const generators = ref<GeneratorListItem[]>([])
const sucursales = ref<SucursalListItem[]>([])
const loadingSucursales = ref(false)

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref<string | null>(null)

onMounted(async () => {
  try {
    generators.value = await listGenerators()
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
})

watch(
  () => form.generator_uuid,
  async (uuid) => {
    form.sucursal_uuid = ''
    sucursales.value = []
    if (!uuid) return
    loadingSucursales.value = true
    try {
      sucursales.value = await listSucursalesByGenerator(uuid)
    } catch {
      sucursales.value = []
    } finally {
      loadingSucursales.value = false
    }
  },
)

function messageOf(e: unknown): string {
  const resp = (e as { response?: { data?: { message?: string } } }).response
  return (
    resp?.data?.message ?? 'No se pudo crear la solicitud. Revisá los datos e intentá de nuevo.'
  )
}

async function onSubmit(): Promise<void> {
  saving.value = true
  generalError.value = null
  clear()

  const payload: PickupRequestCreatePayload = {
    sucursal_uuid: form.sucursal_uuid,
    urgency: form.urgency,
    preferred_window: form.preferred_window || undefined,
    notes: form.notes || undefined,
  }

  try {
    await createPickupRequest(payload)
    router.push('/planificacion/solicitudes')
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
  <section class="rounded-lg bg-white p-8 shadow" data-test="solicitud-form">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Nueva solicitud</h1>
      <RouterLink
        to="/planificacion/solicitudes"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="solicitud-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="solicitud-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form
      v-else
      class="mt-6 space-y-4"
      data-test="solicitud-form-element"
      @submit.prevent="onSubmit"
    >
      <p
        v-if="generalError"
        data-test="solicitud-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ generalError }}
      </p>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Generador" html-for="generator_uuid">
          <select
            id="generator_uuid"
            v-model="form.generator_uuid"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Elegí un generador…</option>
            <option v-for="g in generators" :key="g.uuid" :value="g.uuid">
              {{ g.business_name }}
            </option>
          </select>
        </FormField>

        <FormField label="Sucursal" html-for="sucursal_uuid" :error="errors.sucursal_uuid" required>
          <select
            id="sucursal_uuid"
            v-model="form.sucursal_uuid"
            :disabled="!form.generator_uuid || loadingSucursales"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-50"
          >
            <option value="">
              {{ loadingSucursales ? 'Cargando…' : 'Elegí una sucursal…' }}
            </option>
            <option v-for="s in sucursales" :key="s.uuid" :value="s.uuid">
              {{ s.alias }} — {{ s.address_city }}
            </option>
          </select>
        </FormField>

        <FormField label="Urgencia" html-for="urgency" :error="errors.urgency">
          <select
            id="urgency"
            v-model="form.urgency"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgente</option>
          </select>
        </FormField>

        <FormField
          label="Ventana preferida"
          html-for="preferred_window"
          :error="errors.preferred_window"
        >
          <input
            id="preferred_window"
            v-model="form.preferred_window"
            type="text"
            placeholder="Ej: 14-17"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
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

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="saving"
          data-test="solicitud-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
