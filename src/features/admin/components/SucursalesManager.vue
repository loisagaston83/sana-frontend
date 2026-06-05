<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import FormField from '@/shared/components/FormField.vue'
import { useApiFormErrors } from '@/shared/composables/useApiFormErrors'
import {
  listSucursales,
  getSucursal,
  createSucursal,
  updateSucursal,
  deleteSucursal,
} from '../service/sucursalesApi'
import type { Jurisdiction, SucursalListItem } from '../types/sucursal'

/**
 * Gestión de las sucursales de un generador (parte del agregado Generator). Se embebe
 * en el detalle del generador. Lista + alta/edición (form embebido) + baja. AuthZ por
 * permiso (generator.update para alta/edición, generator.delete para baja).
 */
defineOptions({ name: 'SucursalesManager' })

const props = defineProps<{ generatorUuid: string }>()

const auth = useAuthStore()
const { errors, setFromError, clear } = useApiFormErrors()

const JURISDICTIONS: { value: Jurisdiction; label: string }[] = [
  { value: 'nacional', label: 'Nacional' },
  { value: 'baires_provincia', label: 'Buenos Aires (provincia)' },
  { value: 'caba', label: 'CABA' },
  { value: 'larioja', label: 'La Rioja' },
  { value: 'otro', label: 'Otro' },
]

const items = ref<SucursalListItem[]>([])
const loading = ref(true)
const error = ref(false)

const mode = ref<'none' | 'create' | 'edit'>('none')
const editingUuid = ref<string | null>(null)
const saving = ref(false)
const generalError = ref<string | null>(null)

const emptyForm = () => ({
  alias: '',
  address_street: '',
  address_number: '',
  address_apartment: '',
  address_city: '',
  address_province: '',
  address_postal_code: '',
  latitude: 0,
  longitude: 0,
  phone: '',
  contact_email: '',
  pickup_window: '',
  special_instructions: '',
  jurisdiction: 'baires_provincia' as Jurisdiction,
  active: true,
})
const form = reactive(emptyForm())

async function load(): Promise<void> {
  loading.value = true
  error.value = false
  try {
    items.value = await listSucursales(props.generatorUuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

onMounted(load)

function resetForm(): void {
  Object.assign(form, emptyForm())
  clear()
  generalError.value = null
}

function openCreate(): void {
  resetForm()
  editingUuid.value = null
  mode.value = 'create'
}

async function openEdit(uuid: string): Promise<void> {
  resetForm()
  editingUuid.value = uuid
  mode.value = 'edit'
  try {
    const s = await getSucursal(uuid)
    Object.assign(form, {
      alias: s.alias,
      address_street: s.address_street,
      address_number: s.address_number,
      address_apartment: s.address_apartment ?? '',
      address_city: s.address_city,
      address_province: s.address_province,
      address_postal_code: s.address_postal_code,
      latitude: Number(s.latitude),
      longitude: Number(s.longitude),
      phone: s.phone ?? '',
      contact_email: s.contact_email ?? '',
      pickup_window: s.pickup_window ?? '',
      special_instructions: s.special_instructions ?? '',
      jurisdiction: s.jurisdiction,
      active: s.active,
    })
  } catch {
    generalError.value = 'No se pudo cargar la sucursal.'
  }
}

function cancelForm(): void {
  mode.value = 'none'
  editingUuid.value = null
}

async function submit(): Promise<void> {
  saving.value = true
  generalError.value = null
  clear()
  const payload = { ...form }
  try {
    if (mode.value === 'edit' && editingUuid.value) {
      await updateSucursal(editingUuid.value, payload)
    } else {
      await createSucursal(props.generatorUuid, payload)
    }
    cancelForm()
    await load()
  } catch (e) {
    if (!setFromError(e)) {
      generalError.value = 'No se pudo guardar la sucursal. Revisá los datos e intentá de nuevo.'
    }
  } finally {
    saving.value = false
  }
}

async function remove(uuid: string): Promise<void> {
  if (!window.confirm('¿Eliminar esta sucursal?')) return
  try {
    await deleteSucursal(uuid)
    await load()
  } catch {
    generalError.value = 'No se pudo eliminar la sucursal.'
  }
}
</script>

<template>
  <section data-test="sucursales-manager" class="mt-8 border-t border-gray-200 pt-6">
    <div class="flex items-center justify-between">
      <h2 class="text-base font-semibold text-gray-900">Sucursales</h2>
      <button
        v-if="auth.can('generator.update') && mode === 'none'"
        type="button"
        data-test="sucursal-nueva"
        class="rounded bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-700"
        @click="openCreate"
      >
        Nueva sucursal
      </button>
    </div>

    <p v-if="loading" class="mt-3 text-sm text-gray-500">Cargando sucursales...</p>
    <p
      v-else-if="error"
      class="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar las sucursales.
    </p>

    <template v-else>
      <p
        v-if="items.length === 0 && mode === 'none'"
        data-test="sucursales-empty"
        class="mt-3 text-sm text-gray-500"
      >
        Este generador no tiene sucursales cargadas.
      </p>

      <table v-else-if="items.length > 0" class="mt-3 w-full text-left text-sm">
        <thead>
          <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
            <th class="py-2 pr-4 font-semibold">Alias</th>
            <th class="py-2 pr-4 font-semibold">Ciudad</th>
            <th class="py-2 pr-4 font-semibold">Activa</th>
            <th class="py-2 font-semibold"></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in items"
            :key="s.uuid"
            data-test="sucursal-row"
            class="border-b border-gray-100"
          >
            <td class="py-2 pr-4 text-gray-900">{{ s.alias }}</td>
            <td class="py-2 pr-4 text-gray-600">{{ s.address_city }}</td>
            <td class="py-2 pr-4 text-gray-600">{{ s.active ? 'Sí' : 'No' }}</td>
            <td class="py-2 text-right">
              <button
                v-if="auth.can('generator.update')"
                type="button"
                data-test="sucursal-editar"
                class="mr-3 text-sm text-gray-700 underline hover:text-gray-900"
                @click="openEdit(s.uuid)"
              >
                Editar
              </button>
              <button
                v-if="auth.can('generator.delete')"
                type="button"
                data-test="sucursal-eliminar"
                class="text-sm text-red-600 underline hover:text-red-800"
                @click="remove(s.uuid)"
              >
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Form de alta/edición -->
      <form
        v-if="mode !== 'none'"
        data-test="sucursal-form"
        class="mt-4 space-y-3 rounded border border-gray-200 p-4"
        @submit.prevent="submit"
      >
        <p class="text-sm font-medium text-gray-700">
          {{ mode === 'edit' ? 'Editar sucursal' : 'Nueva sucursal' }}
        </p>
        <p
          v-if="generalError"
          data-test="sucursal-form-error"
          class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {{ generalError }}
        </p>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Alias" html-for="s_alias" :error="errors.alias" required>
            <input
              id="s_alias"
              v-model="form.alias"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Jurisdicción" html-for="s_jur" :error="errors.jurisdiction" required>
            <select
              id="s_jur"
              v-model="form.jurisdiction"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            >
              <option v-for="j in JURISDICTIONS" :key="j.value" :value="j.value">
                {{ j.label }}
              </option>
            </select>
          </FormField>
          <FormField label="Calle" html-for="s_street" :error="errors.address_street" required>
            <input
              id="s_street"
              v-model="form.address_street"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Número" html-for="s_num" :error="errors.address_number" required>
            <input
              id="s_num"
              v-model="form.address_number"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Ciudad" html-for="s_city" :error="errors.address_city" required>
            <input
              id="s_city"
              v-model="form.address_city"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Provincia" html-for="s_prov" :error="errors.address_province" required>
            <input
              id="s_prov"
              v-model="form.address_province"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField
            label="Código postal"
            html-for="s_cp"
            :error="errors.address_postal_code"
            required
          >
            <input
              id="s_cp"
              v-model="form.address_postal_code"
              type="text"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Ventana de retiro" html-for="s_win" :error="errors.pickup_window">
            <input
              id="s_win"
              v-model="form.pickup_window"
              type="text"
              placeholder="Ej: 8-12"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Latitud" html-for="s_lat" :error="errors.latitude" required>
            <input
              id="s_lat"
              v-model.number="form.latitude"
              type="number"
              step="0.0000001"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            />
          </FormField>
          <FormField label="Longitud" html-for="s_lng" :error="errors.longitude" required>
            <input
              id="s_lng"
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
            La sucursal está activa
          </label>
        </FormField>

        <div class="flex justify-end gap-2">
          <button
            type="button"
            class="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            @click="cancelForm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="saving"
            data-test="sucursal-form-submit"
            class="rounded bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {{ saving ? 'Guardando…' : 'Guardar' }}
          </button>
        </div>
      </form>
    </template>
  </section>
</template>
