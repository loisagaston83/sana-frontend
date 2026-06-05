<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RecolectorLayout from '../components/RecolectorLayout.vue'
import SignaturePad from '../components/SignaturePad.vue'
import { useTurnoStore } from '../stores/useTurnoStore'
import { useGeolocation, type GeoPoint } from '../hooks/useGeolocation'
import { clientUuid } from '../clientUuid'
import type { PickupItemDraft } from '../types/pickup'
import type { PendingStatus } from '../offline/db'

/**
 * F2 — Captura de la recolección en una parada (SANA-4, US2). Marca llegada (GPS), elige
 * talonario y responsable, carga ítems (tipo/bolsas/peso), saca foto y toma la firma; al
 * completar arma el pickup con uuid de cliente y lo sincroniza (POST /pickups + foto).
 * El troquel lo emite el back asíncrono (el código TRQ queda pendiente). Iteración
 * online: si no hay red el envío falla con aviso; la cola offline llega en US3.
 */
defineOptions({ name: 'ParadaView' })

const route = useRoute()
const router = useRouter()
const turno = useTurnoStore()
const { getPosition } = useGeolocation()

const stopUuid = computed(() => String(route.params.stopUuid))
const stop = computed(() => turno.findStop(stopUuid.value))

type Phase = 'capture' | 'submitting' | 'done'
const phase = ref<Phase>('capture')

const arrival = ref<(GeoPoint & { at: string }) | null>(null)
const capturingArrival = ref(false)
const tagCode = ref('')
const responsibleUuid = ref('')
const items = ref<PickupItemDraft[]>([
  { residue_type_uuid: '', bag_count: null, declared_weight_kg: null },
])
const photoFile = ref<File | null>(null)
const photoPreview = ref<string | null>(null)
const signatureData = ref<string | null>(null)
const submitError = ref('')
const resultStatus = ref<PendingStatus | null>(null)

/** Mensaje de confirmación según el resultado de la captura (sincronizada/pendiente/conflicto). */
const doneView = computed(() => {
  switch (resultStatus.value) {
    case 'synced':
      return {
        icon: '✓',
        cls: 'bg-emerald-100 text-emerald-700',
        title: 'Recolección registrada',
        text: 'El troquel se está emitiendo. Su código aparecerá cuando termine el procesamiento.',
      }
    case 'conflict':
      return {
        icon: '!',
        cls: 'bg-red-100 text-red-700',
        title: 'Guardada con un conflicto',
        text: 'La recolección quedó marcada para revisión con administración.',
      }
    default:
      return {
        icon: '⏳',
        cls: 'bg-amber-100 text-amber-700',
        title: 'Recolección guardada',
        text: 'Se sincronizará automáticamente cuando vuelva la señal.',
      }
  }
})

onMounted(async () => {
  await turno.load()
})

async function registrarLlegada(): Promise<void> {
  capturingArrival.value = true
  const point = await getPosition()
  arrival.value = { ...point, at: new Date().toISOString() }
  capturingArrival.value = false
}

function addItem(): void {
  items.value.push({ residue_type_uuid: '', bag_count: null, declared_weight_kg: null })
}

function removeItem(index: number): void {
  if (items.value.length > 1) items.value.splice(index, 1)
}

function onPhoto(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photoFile.value = file
  photoPreview.value = file ? URL.createObjectURL(file) : null
}

function validate(): string | null {
  if (!arrival.value) return 'Registrá la llegada primero.'
  if (!tagCode.value) return 'Elegí la etiqueta del talonario.'
  if (!responsibleUuid.value) return 'Elegí quién firma.'
  const validItems = items.value.filter(
    (it) => it.residue_type_uuid && Number(it.bag_count) > 0 && Number(it.declared_weight_kg) > 0,
  )
  if (validItems.length === 0) return 'Cargá al menos un ítem con tipo, bolsas y peso.'
  if (!photoFile.value) return 'Sacá una foto del retiro.'
  if (!signatureData.value) return 'Falta la firma del responsable.'
  return null
}

async function completar(): Promise<void> {
  submitError.value = ''
  const error = validate()
  if (error) {
    submitError.value = error
    return
  }

  phase.value = 'submitting'
  const completed = await getPosition()
  const payload = {
    uuid: clientUuid(),
    route_uuid: turno.routeToday!.route.uuid,
    sucursal_uuid: stop.value!.sucursal!.uuid,
    responsible_uuid: responsibleUuid.value,
    arrived_at: arrival.value!.at,
    arrived_lat: arrival.value!.lat,
    arrived_lng: arrival.value!.lng,
    completed_at: new Date().toISOString(),
    completed_lat: completed.lat,
    completed_lng: completed.lng,
    signature_data: signatureData.value!,
    tag_code: tagCode.value,
    items: items.value
      .filter(
        (it) =>
          it.residue_type_uuid && Number(it.bag_count) > 0 && Number(it.declared_weight_kg) > 0,
      )
      .map((it) => ({
        uuid: clientUuid(),
        residue_type_uuid: it.residue_type_uuid,
        bag_count: Number(it.bag_count),
        declared_weight_kg: Number(it.declared_weight_kg),
      })),
  }

  const photo = photoFile.value
    ? { uuid: clientUuid(), type: 'bags_photo', blob: photoFile.value }
    : null

  // Always-enqueue (offline-first): la captura se guarda local y se intenta sincronizar
  // en el acto. Nunca se pierde; si no hay red, queda pendiente y reintenta sola (US3).
  resultStatus.value = await turno.capture(payload, photo)
  phase.value = 'done'
}
</script>

<template>
  <RecolectorLayout title="Recolección">
    <p v-if="turno.loadState === 'loading'" class="text-sm text-gray-500">Cargando…</p>

    <div
      v-else-if="!stop || !stop.sucursal"
      data-test="parada-not-found"
      class="rounded-lg border border-gray-200 bg-white px-4 py-6 text-center text-sm text-gray-500"
    >
      No encontramos esta parada en tu ruta de hoy.
      <RouterLink to="/recolector" class="mt-2 block font-medium text-emerald-700">
        Volver a la ruta
      </RouterLink>
    </div>

    <!-- Confirmación -->
    <div v-else-if="phase === 'done'" data-test="parada-done" class="text-center">
      <div
        class="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl"
        :class="doneView.cls"
      >
        {{ doneView.icon }}
      </div>
      <h2 class="mt-3 text-lg font-semibold text-gray-900">{{ doneView.title }}</h2>
      <p class="mt-1 text-sm text-gray-500">{{ doneView.text }}</p>
      <button
        type="button"
        data-test="parada-volver"
        class="mt-5 w-full rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white"
        @click="router.push('/recolector')"
      >
        Volver a la ruta
      </button>
    </div>

    <!-- Captura -->
    <div v-else data-test="parada-capture">
      <section class="mb-4 rounded-lg bg-white p-4 shadow-sm">
        <p class="font-semibold text-gray-900">{{ stop.sucursal.alias }}</p>
        <p class="text-sm text-gray-500">{{ stop.sucursal.address }}</p>
        <p v-if="stop.sucursal.pickup_window" class="mt-1 text-xs text-gray-400">
          Ventana: {{ stop.sucursal.pickup_window }}
        </p>
      </section>

      <!-- Llegada -->
      <section class="mb-4 rounded-lg bg-white p-4 shadow-sm">
        <button
          v-if="!arrival"
          type="button"
          :disabled="capturingArrival"
          data-test="parada-llegada"
          class="w-full rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white disabled:opacity-60"
          @click="registrarLlegada"
        >
          {{ capturingArrival ? 'Tomando ubicación…' : 'Registrar llegada' }}
        </button>
        <p v-else class="text-sm text-emerald-700" data-test="parada-llegada-ok">
          Llegada registrada
          <span v-if="arrival.lat !== null" class="text-gray-400">
            ({{ arrival.lat?.toFixed(5) }}, {{ arrival.lng?.toFixed(5) }})
          </span>
          <span v-else class="text-gray-400">(sin GPS)</span>
        </p>
      </section>

      <!-- Formulario (habilitado tras la llegada) -->
      <form v-if="arrival" class="space-y-4" @submit.prevent="completar">
        <section class="rounded-lg bg-white p-4 shadow-sm">
          <label class="mb-1 block text-sm font-medium text-gray-700"
            >Etiqueta del talonario *</label
          >
          <select
            v-model="tagCode"
            data-test="parada-tag"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí una etiqueta</option>
            <option v-for="code in turno.tagCodes" :key="code" :value="code">{{ code }}</option>
          </select>
        </section>

        <section class="rounded-lg bg-white p-4 shadow-sm">
          <label class="mb-1 block text-sm font-medium text-gray-700"
            >Responsable que firma *</label
          >
          <select
            v-model="responsibleUuid"
            data-test="parada-responsible"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="" disabled>Elegí quién firma</option>
            <option v-for="r in stop.sucursal.responsibles" :key="r.uuid" :value="r.uuid">
              {{ r.name }}
            </option>
          </select>
        </section>

        <!-- Ítems -->
        <section class="rounded-lg bg-white p-4 shadow-sm">
          <div class="mb-2 flex items-center justify-between">
            <label class="text-sm font-medium text-gray-700">Ítems *</label>
            <button
              type="button"
              data-test="parada-add-item"
              class="text-sm font-medium text-emerald-700"
              @click="addItem"
            >
              + Agregar
            </button>
          </div>
          <div
            v-for="(item, i) in items"
            :key="i"
            data-test="parada-item"
            class="mb-3 space-y-2 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
          >
            <select
              v-model="item.residue_type_uuid"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="" disabled>Tipo de residuo</option>
              <option
                v-for="rt in turno.routeToday?.residue_types ?? []"
                :key="rt.uuid"
                :value="rt.uuid"
              >
                {{ rt.code }} — {{ rt.name }}
              </option>
            </select>
            <div class="flex gap-2">
              <input
                v-model.number="item.bag_count"
                type="number"
                min="1"
                inputmode="numeric"
                placeholder="Bolsas"
                class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
              <input
                v-model.number="item.declared_weight_kg"
                type="number"
                min="0"
                step="0.01"
                inputmode="decimal"
                placeholder="Peso (kg)"
                class="w-full rounded border border-gray-300 px-3 py-2 text-sm"
              />
              <button
                v-if="items.length > 1"
                type="button"
                class="shrink-0 px-2 text-sm text-red-600"
                @click="removeItem(i)"
              >
                ✕
              </button>
            </div>
          </div>
        </section>

        <!-- Foto -->
        <section class="rounded-lg bg-white p-4 shadow-sm">
          <label class="mb-1 block text-sm font-medium text-gray-700">Foto del retiro *</label>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            data-test="parada-photo"
            class="block w-full text-sm text-gray-600"
            @change="onPhoto"
          />
          <img v-if="photoPreview" :src="photoPreview" alt="foto" class="mt-2 max-h-40 rounded" />
        </section>

        <!-- Firma -->
        <section class="rounded-lg bg-white p-4 shadow-sm">
          <label class="mb-2 block text-sm font-medium text-gray-700"
            >Firma del responsable *</label
          >
          <SignaturePad v-model="signatureData" />
        </section>

        <p
          v-if="submitError"
          data-test="parada-error"
          class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {{ submitError }}
        </p>

        <button
          type="submit"
          :disabled="phase === 'submitting'"
          data-test="parada-completar"
          class="w-full rounded-lg bg-emerald-700 px-4 py-3 font-medium text-white disabled:opacity-60"
        >
          {{ phase === 'submitting' ? 'Registrando…' : 'Completar recolección' }}
        </button>
      </form>
    </div>
  </RecolectorLayout>
</template>
