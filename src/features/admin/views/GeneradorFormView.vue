<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import { getGenerator, createGenerator, updateGenerator } from '../service/generatorsApi'
import type {
  GeneratorCreatePayload,
  GeneratorCategory,
  GeneratorSector,
  GeneratorSize,
  GeneratorUpdatePayload,
} from '../types/generator'

defineOptions({ name: 'GeneradorFormView' })

// Formulario compartido de alta/edicion de generador (U-1a Fase 2). Modo por uuid de
// la ruta. status NO se edita aca (transicion via generator.activate). Maneja el 422
// mapeando errores por campo (useApiFormErrors).
const route = useRoute()
const router = useRouter()
const { errors, setFromError, clear } = useApiFormErrors()

const uuid = route.params.uuid as string | undefined
const isEdit = computed(() => Boolean(uuid))

const CATEGORIES: GeneratorCategory[] = [
  'hospital',
  'clinic',
  'lab',
  'office',
  'pharmacy',
  'vet',
  'other',
]
const SIZES: GeneratorSize[] = ['large', 'medium', 'small']
const SECTORS: GeneratorSector[] = ['public', 'private']

const form = reactive({
  business_name: '',
  cuit: '',
  category: '' as GeneratorCategory | '',
  size: '' as GeneratorSize | '',
  sector: '' as GeneratorSector | '',
  opds_registration: '',
  municipal_license: '',
  sisa_code: '',
  caa_number: '',
  caa_issued_at: '',
  caa_expires_at: '',
  notes: '',
})

const loading = ref(true)
const loadError = ref(false)
const saving = ref(false)
const generalError = ref(false)

onMounted(async () => {
  try {
    if (isEdit.value && uuid) {
      const g = await getGenerator(uuid)
      form.business_name = g.business_name
      form.cuit = g.cuit
      form.category = g.category
      form.size = g.size
      form.sector = g.sector
      form.opds_registration = g.opds_registration ?? ''
      form.municipal_license = g.municipal_license ?? ''
      form.sisa_code = g.sisa_code ?? ''
      form.caa_number = g.caa_number ?? ''
      form.caa_issued_at = g.caa_issued_at ?? ''
      form.caa_expires_at = g.caa_expires_at ?? ''
      form.notes = g.notes ?? ''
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

  const payload: GeneratorCreatePayload | GeneratorUpdatePayload = {
    business_name: form.business_name,
    cuit: form.cuit,
    category: form.category as GeneratorCategory,
    size: form.size as GeneratorSize,
    sector: form.sector as GeneratorSector,
    opds_registration: nullable(form.opds_registration),
    municipal_license: nullable(form.municipal_license),
    sisa_code: nullable(form.sisa_code),
    caa_number: nullable(form.caa_number),
    caa_issued_at: nullable(form.caa_issued_at),
    caa_expires_at: nullable(form.caa_expires_at),
    notes: nullable(form.notes),
  }

  try {
    const saved =
      isEdit.value && uuid
        ? await updateGenerator(uuid, payload)
        : await createGenerator(payload as GeneratorCreatePayload)
    router.push(`/gestion/generadores/${saved.uuid}`)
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
  <section class="rounded-lg bg-white p-8 shadow" data-test="generador-form-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">
        {{ isEdit ? 'Editar generador' : 'Nuevo generador' }}
      </h1>
      <RouterLink
        to="/gestion/generadores"
        class="text-sm text-gray-600 underline hover:text-gray-900"
      >
        Volver al listado
      </RouterLink>
    </div>

    <p v-if="loading" data-test="generador-form-loading" class="mt-4 text-sm text-gray-500">
      Cargando...
    </p>

    <p
      v-else-if="loadError"
      data-test="generador-form-load-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el formulario. Intentá de nuevo.
    </p>

    <form v-else class="mt-6 space-y-4" data-test="generador-form" @submit.prevent="onSubmit">
      <p
        v-if="generalError"
        data-test="generador-form-general-error"
        class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        No se pudo guardar el generador. Revisá los datos e intentá de nuevo.
      </p>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Razon social"
          html-for="business_name"
          :error="errors.business_name"
          required
        >
          <input
            id="business_name"
            v-model="form.business_name"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="CUIT" html-for="cuit" :error="errors.cuit" required>
          <input
            id="cuit"
            v-model="form.cuit"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Categoria" html-for="category" :error="errors.category" required>
          <select
            id="category"
            v-model="form.category"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí…</option>
            <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
          </select>
        </FormField>
        <FormField label="Tamanio" html-for="size" :error="errors.size" required>
          <select
            id="size"
            v-model="form.size"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí…</option>
            <option v-for="s in SIZES" :key="s" :value="s">{{ s }}</option>
          </select>
        </FormField>
        <FormField label="Sector" html-for="sector" :error="errors.sector" required>
          <select
            id="sector"
            v-model="form.sector"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí…</option>
            <option v-for="s in SECTORS" :key="s" :value="s">{{ s }}</option>
          </select>
        </FormField>
        <FormField
          label="Registro OPDS"
          html-for="opds_registration"
          :error="errors.opds_registration"
        >
          <input
            id="opds_registration"
            v-model="form.opds_registration"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField
          label="Habilitacion municipal"
          html-for="municipal_license"
          :error="errors.municipal_license"
        >
          <input
            id="municipal_license"
            v-model="form.municipal_license"
            type="text"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Codigo SISA" html-for="sisa_code" :error="errors.sisa_code">
          <input
            id="sisa_code"
            v-model="form.sisa_code"
            type="text"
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
        <FormField label="CAA emitido" html-for="caa_issued_at" :error="errors.caa_issued_at">
          <input
            id="caa_issued_at"
            v-model="form.caa_issued_at"
            type="date"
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
      </div>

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
          data-test="generador-form-submit"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {{ saving ? 'Guardando…' : 'Guardar' }}
        </button>
      </div>
    </form>
  </section>
</template>
