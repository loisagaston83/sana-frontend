<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getGenerator } from '../service/generatorsApi'
import type { GeneratorDetail } from '../types/generator'
import SucursalesManager from '../components/SucursalesManager.vue'

defineOptions({ name: 'GeneradorDetalleView' })

const route = useRoute()
const auth = useAuthStore()
const uuid = route.params.uuid as string

const generator = ref<GeneratorDetail | null>(null)
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    generator.value = await getGenerator(uuid)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="generador-detalle-home">
    <div class="flex items-center justify-between">
      <h1 class="text-lg font-semibold text-gray-900">Detalle del generador</h1>
      <div class="flex items-center gap-4">
        <RouterLink
          v-if="generator && auth.can('generator.update')"
          :to="`/gestion/generadores/${generator.uuid}/editar`"
          data-test="generador-editar-link"
          class="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Editar
        </RouterLink>
        <RouterLink
          to="/gestion/generadores"
          class="text-sm text-gray-600 underline hover:text-gray-900"
          data-test="generador-detalle-volver"
        >
          Volver al listado
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" data-test="generador-detalle-loading" class="mt-4 text-sm text-gray-500">
      Cargando generador...
    </p>

    <p
      v-else-if="error"
      data-test="generador-detalle-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudo cargar el generador. Puede no existir o no pertenecer a este operador.
    </p>

    <dl
      v-else-if="generator"
      data-test="generador-detalle-content"
      class="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2"
    >
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Razon social</dt>
        <dd class="text-sm text-gray-900">{{ generator.business_name }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CUIT</dt>
        <dd class="text-sm text-gray-900">{{ generator.cuit }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Categoria</dt>
        <dd class="text-sm text-gray-900">{{ generator.category }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Tamanio</dt>
        <dd class="text-sm text-gray-900">{{ generator.size }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Sector</dt>
        <dd class="text-sm text-gray-900">{{ generator.sector }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Estado</dt>
        <dd class="text-sm text-gray-900">{{ generator.status }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Registro OPDS</dt>
        <dd class="text-sm text-gray-900">{{ generator.opds_registration ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Habilitacion municipal</dt>
        <dd class="text-sm text-gray-900">{{ generator.municipal_license ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">Codigo SISA</dt>
        <dd class="text-sm text-gray-900">{{ generator.sisa_code ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CAA (numero)</dt>
        <dd class="text-sm text-gray-900">{{ generator.caa_number ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CAA emitido</dt>
        <dd class="text-sm text-gray-900">{{ generator.caa_issued_at ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-xs uppercase tracking-wide text-gray-400">CAA vence</dt>
        <dd class="text-sm text-gray-900">{{ generator.caa_expires_at ?? '—' }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-xs uppercase tracking-wide text-gray-400">Notas</dt>
        <dd class="text-sm text-gray-900">{{ generator.notes ?? '—' }}</dd>
      </div>
    </dl>

    <SucursalesManager v-if="generator" :generator-uuid="generator.uuid" />
  </section>
</template>
