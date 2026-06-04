<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { getPlant, createPlant, updatePlant } from '../service/plantsApi'
import type { PlantCreatePayload } from '../types/plant'

defineOptions({ name: 'PlantaFormView' })

// Formulario compartido de alta/edicion de planta (U-1a Fase 2). Modo por uuid de la
// ruta. active editable en ambos modos (default true). Maneja el 422 mapeando
// errores por campo (useApiFormErrors).
const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const form = reactive({
  name: '',
  address_street: '',
  address_number: '',
  address_city: '',
  address_province: '',
  latitude: 0,
  longitude: 0,
  active: true,
})

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref(false)

onMounted(async () => {
  try {
    if (isEdit.value && uuid) {
      const p = await getPlant(uuid)
      form.name = p.name
      form.address_street = p.address_street
      form.address_number = p.address_number
      form.address_city = p.address_city
      form.address_province = p.address_province
      form.latitude = Number(p.latitude)
      form.longitude = Number(p.longitude)
      form.active = p.active
    }
  } catch {
    loadError.value = true
  } finally {
    loading.value = false
  }
})

async function onSubmit(): Promise<void> {
  saving.value = true
  generalError.value = false
  clear()

  const payload: PlantCreatePayload = {
    name: form.name,
    address_street: form.address_street,
    address_number: form.address_number,
    address_city: form.address_city,
    address_province: form.address_province,
    latitude: form.latitude,
    longitude: form.longitude,
    active: form.active,
  }

  try {
    const saved =
      isEdit.value && uuid ? await updatePlant(uuid, payload) : await createPlant(payload)
    router.push(`/gestion/plantas/${saved.uuid}`)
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
  <section class="rounded-lg bg-white p-8 shadow" data-test="planta-form-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar planta' : 'Nueva planta' }}
      </h1>
      <RouterLink to="/gestion/plantas" class="text-sm text-gray-600 underline hover:text-gray-900">
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="planta-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="planta-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form v-else class="mt-6 space-y-4" data-test="planta-form" @submit.prevent="onSubmit">
      <p
        v-if="generalError"
        data-test="planta-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        No se pudo guardar la planta. Revisá los datos e intentá de nuevo.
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
        <FormField label="Calle" html-for="address_street" :error="errors.address_street" required>
          <input
            id="address_street"
            v-model="form.address_street"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Numero" html-for="address_number" :error="errors.address_number" required>
          <input
            id="address_number"
            v-model="form.address_number"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Ciudad" html-for="address_city" :error="errors.address_city" required>
          <input
            id="address_city"
            v-model="form.address_city"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Provincia"
          html-for="address_province"
          :error="errors.address_province"
          required
        >
          <input
            id="address_province"
            v-model="form.address_province"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Latitud" html-for="latitude" :error="errors.latitude" required>
          <input
            id="latitude"
            v-model.number="form.latitude"
            type="number"
            step="0.0000001"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Longitud" html-for="longitude" :error="errors.longitude" required>
          <input
            id="longitude"
            v-model.number="form.longitude"
            type="number"
            step="0.0000001"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>

      <FormField label="Activa" :error="errors.active">
        <label class="flex items-center gap-2 text-sm">
          <input v-model="form.active" type="checkbox" />
          La planta esta activa
        </label>
      </FormField>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="saving"
          data-test="planta-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
