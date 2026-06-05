<script setup lang="ts">
import { ref, onMounted } from 'vue'

/**
 * Pad de firma del responsable (SANA-4, F2). Canvas HTML5 con eventos de puntero (dedo o
 * stylus en el celular). El valor (v-model) es el dataURL PNG de la firma, o null si está
 * vacío — lo consume el payload del pickup como signature_data. Sin dependencias: canvas
 * nativo + pointer events.
 */
defineOptions({ name: 'SignaturePad' })

const model = defineModel<string | null>({ default: null })

const canvas = ref<HTMLCanvasElement | null>(null)
const drawing = ref(false)
const hasStroke = ref(false)

function ctx(): CanvasRenderingContext2D | null {
  return canvas.value?.getContext('2d') ?? null
}

function pointerPos(e: PointerEvent): { x: number; y: number } {
  const rect = canvas.value!.getBoundingClientRect()
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}

function start(e: PointerEvent): void {
  const c = ctx()
  if (!c) return
  drawing.value = true
  const { x, y } = pointerPos(e)
  c.beginPath()
  c.moveTo(x, y)
}

function move(e: PointerEvent): void {
  if (!drawing.value) return
  const c = ctx()
  if (!c) return
  const { x, y } = pointerPos(e)
  c.lineTo(x, y)
  c.stroke()
  hasStroke.value = true
}

function end(): void {
  if (!drawing.value) return
  drawing.value = false
  model.value = hasStroke.value ? (canvas.value?.toDataURL('image/png') ?? null) : null
}

function clear(): void {
  const c = ctx()
  if (!c || !canvas.value) return
  c.clearRect(0, 0, canvas.value.width, canvas.value.height)
  hasStroke.value = false
  model.value = null
}

onMounted(() => {
  const c = ctx()
  if (c) {
    c.lineWidth = 2
    c.lineCap = 'round'
    c.strokeStyle = '#111827'
  }
})

defineExpose({ clear })
</script>

<template>
  <div>
    <canvas
      ref="canvas"
      width="320"
      height="140"
      data-test="signature-canvas"
      class="w-full touch-none rounded border border-gray-300 bg-white"
      @pointerdown="start"
      @pointermove="move"
      @pointerup="end"
      @pointerleave="end"
    />
    <button
      type="button"
      data-test="signature-clear"
      class="mt-1 text-xs text-gray-500 underline"
      @click="clear"
    >
      Limpiar firma
    </button>
  </div>
</template>
