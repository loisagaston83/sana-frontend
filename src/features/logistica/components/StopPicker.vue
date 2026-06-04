<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { listGenerators } from '@/features/admin/service/generatorsApi'
import type { GeneratorListItem } from '@/features/admin/types/generator'
import { listSucursalesByGenerator } from '../service/sucursalesApi'
import type { SucursalListItem } from '../types/sucursal'
import type { StopDraft } from '../types/route'

/**
 * Selector de paradas de una ruta. v-model: StopDraft[] (orden 1..N). Flujo: elegir un
 * generador → listar sus sucursales (GET /generators/{uuid}/sucursales) → agregar las
 * que correspondan, reordenar y quitar. El alias es sólo display; el padre mapea a
 * RouteStopPayload al enviar.
 */
defineOptions({ name: 'StopPicker' })

const props = defineProps<{ modelValue: StopDraft[] }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: StopDraft[]): void }>()

const generators = ref<GeneratorListItem[]>([])
const selectedGeneratorUuid = ref('')
const sucursales = ref<SucursalListItem[]>([])
const loadingSucursales = ref(false)

onMounted(async () => {
  try {
    generators.value = await listGenerators()
  } catch {
    generators.value = []
  }
})

watch(selectedGeneratorUuid, async (uuid) => {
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
})

// Sucursales del generador elegido que aún no son parada (evita duplicados).
const availableSucursales = computed(() =>
  sucursales.value.filter((s) => !props.modelValue.some((stop) => stop.sucursal_uuid === s.uuid)),
)

/** Reindexa sequence_order a 1..N y emite. */
function emitStops(next: StopDraft[]): void {
  emit(
    'update:modelValue',
    next.map((stop, i) => ({ ...stop, sequence_order: i + 1 })),
  )
}

function addStop(s: SucursalListItem): void {
  emitStops([...props.modelValue, { sucursal_uuid: s.uuid, alias: s.alias, sequence_order: 0 }])
}

function removeStop(index: number): void {
  emitStops(props.modelValue.filter((_, i) => i !== index))
}

function moveUp(index: number): void {
  if (index === 0) return
  const copy = [...props.modelValue]
  const [moved] = copy.splice(index, 1)
  if (!moved) return
  copy.splice(index - 1, 0, moved)
  emitStops(copy)
}

function moveDown(index: number): void {
  if (index === props.modelValue.length - 1) return
  const copy = [...props.modelValue]
  const [moved] = copy.splice(index, 1)
  if (!moved) return
  copy.splice(index + 1, 0, moved)
  emitStops(copy)
}
</script>

<template>
  <div data-test="stop-picker" class="space-y-4">
    <!-- Paradas elegidas, en orden -->
    <div>
      <p class="mb-1 text-sm font-medium text-gray-700">Paradas ({{ modelValue.length }})</p>
      <p v-if="modelValue.length === 0" data-test="stop-picker-empty" class="text-sm text-gray-500">
        Todavía no agregaste paradas.
      </p>
      <ol v-else class="space-y-1">
        <li
          v-for="(stop, index) in modelValue"
          :key="stop.sucursal_uuid"
          data-test="stop-picker-item"
          class="flex items-center gap-2 rounded border border-gray-200 px-3 py-2 text-sm"
        >
          <span class="font-medium text-gray-400">{{ stop.sequence_order }}.</span>
          <span class="flex-1 text-gray-900">{{ stop.alias }}</span>
          <button
            type="button"
            class="px-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"
            :disabled="index === 0"
            aria-label="Subir"
            @click="moveUp(index)"
          >
            ↑
          </button>
          <button
            type="button"
            class="px-1 text-gray-400 hover:text-gray-700 disabled:opacity-30"
            :disabled="index === modelValue.length - 1"
            aria-label="Bajar"
            @click="moveDown(index)"
          >
            ↓
          </button>
          <button
            type="button"
            data-test="stop-remove"
            class="px-1 text-red-500 hover:text-red-700"
            aria-label="Quitar"
            @click="removeStop(index)"
          >
            ✕
          </button>
        </li>
      </ol>
    </div>

    <!-- Agregar parada: generador → sucursal -->
    <div class="rounded border border-dashed border-gray-300 p-3">
      <label class="mb-1 block text-sm font-medium text-gray-700">Agregar parada</label>
      <select
        v-model="selectedGeneratorUuid"
        data-test="stop-picker-generator"
        class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
      >
        <option value="">Elegí un generador…</option>
        <option v-for="g in generators" :key="g.uuid" :value="g.uuid">
          {{ g.business_name }}
        </option>
      </select>

      <p v-if="selectedGeneratorUuid && loadingSucursales" class="mt-2 text-sm text-gray-500">
        Cargando sucursales…
      </p>
      <p
        v-else-if="selectedGeneratorUuid && availableSucursales.length === 0"
        class="mt-2 text-sm text-gray-500"
      >
        No hay sucursales disponibles para agregar.
      </p>
      <ul v-else-if="selectedGeneratorUuid" class="mt-2 space-y-1">
        <li
          v-for="s in availableSucursales"
          :key="s.uuid"
          class="flex items-center justify-between rounded px-2 py-1 text-sm hover:bg-gray-50"
        >
          <span class="text-gray-700">{{ s.alias }} — {{ s.address_city }}</span>
          <button
            type="button"
            data-test="stop-add"
            class="rounded border border-gray-300 px-2 py-0.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
            @click="addStop(s)"
          >
            Agregar
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
