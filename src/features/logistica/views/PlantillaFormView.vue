<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { listPlants } from '@/features/admin/service/plantsApi'
import type { PlantListItem } from '@/features/admin/types/plant'
import StopPicker from '../components/StopPicker.vue'
import WeekdayPicker from '../components/WeekdayPicker.vue'
import {
  getRouteTemplate,
  createRouteTemplate,
  updateRouteTemplate,
  syncRouteTemplateStops,
} from '../service/routeTemplatesApi'
import type { RouteTemplateCreatePayload } from '../types/routeTemplate'
import type { RouteStopPayload, StopDraft } from '../types/route'

defineOptions({ name: 'PlantillaFormView' })

const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const form = reactive({
  name: '',
  plant_uuid: '',
  active: true,
})
const daysOfWeek = ref<number[]>([])
const stops = ref<StopDraft[]>([])

const plants = ref<PlantListItem[]>([])

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref<string | null>(null)

onMounted(async () => {
  try {
    plants.value = await listPlants()

    if (isEdit.value && uuid) {
      const t = await getRouteTemplate(uuid)
      form.name = t.name
      form.plant_uuid = t.plant?.uuid ?? ''
      form.active = t.active
      daysOfWeek.value = [...t.recurrence.days_of_week]
      stops.value = t.stops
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

function messageOf(e: unknown): string {
  const resp = (e as { response?: { data?: { message?: string } } }).response
  return (
    resp?.data?.message ?? 'No se pudo guardar la plantilla. Revisá los datos e intentá de nuevo.'
  )
}

async function onSubmit(): Promise<void> {
  saving.value = true
  generalError.value = null
  clear()

  const recurrence = { freq: 'weekly' as const, days_of_week: daysOfWeek.value }

  try {
    if (isEdit.value && uuid) {
      await updateRouteTemplate(uuid, {
        name: form.name,
        plant_uuid: form.plant_uuid,
        recurrence,
        active: form.active,
      })
      await syncRouteTemplateStops(uuid, stopsPayload())
      router.push(`/planificacion/plantillas/${uuid}`)
    } else {
      const payload: RouteTemplateCreatePayload = {
        name: form.name,
        plant_uuid: form.plant_uuid,
        recurrence,
        active: form.active,
        stops: stopsPayload(),
      }
      const saved = await createRouteTemplate(payload)
      router.push(`/planificacion/plantillas/${saved.uuid}`)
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
  <section class="rounded-lg bg-white p-8 shadow" data-test="plantilla-form">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar plantilla' : 'Nueva plantilla' }}
      </h1>
      <RouterLink
        to="/planificacion/plantillas"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="plantilla-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="plantilla-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form
      v-else
      class="mt-6 space-y-4"
      data-test="plantilla-form-element"
      @submit.prevent="onSubmit"
    >
      <p
        v-if="generalError"
        data-test="plantilla-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ generalError }}
      </p>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Nombre" html-for="name" :error="errors.name" required>
          <input
            id="name"
            v-model="form.name"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>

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
      </div>

      <FormField label="Días de la semana" :error="errors['recurrence.days_of_week']" required>
        <WeekdayPicker v-model="daysOfWeek" />
      </FormField>

      <FormField label="Activa" :error="errors.active">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.active" type="checkbox" />
          La plantilla está activa
        </label>
      </FormField>

      <FormField label="Paradas" :error="errors.stops">
        <StopPicker v-model="stops" />
      </FormField>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="saving"
          data-test="plantilla-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
