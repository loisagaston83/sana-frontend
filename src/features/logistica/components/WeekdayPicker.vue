<script setup lang="ts">
import { WEEKDAYS } from '../weekdays'

/**
 * Selector de días de la semana (recurrencia semanal). v-model: number[] en formato
 * ISO (1=lunes … 7=domingo), ordenado ascendente.
 */
defineOptions({ name: 'WeekdayPicker' })

const props = defineProps<{ modelValue: number[] }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: number[]): void }>()

function isSelected(value: number): boolean {
  return props.modelValue.includes(value)
}

function toggle(value: number): void {
  const next = isSelected(value)
    ? props.modelValue.filter((d) => d !== value)
    : [...props.modelValue, value].sort((a, b) => a - b)
  emit('update:modelValue', next)
}
</script>

<template>
  <div data-test="weekday-picker" class="flex flex-wrap gap-2">
    <button
      v-for="day in WEEKDAYS"
      :key="day.value"
      type="button"
      :data-test="`weekday-${day.value}`"
      :aria-pressed="isSelected(day.value)"
      class="rounded border px-3 py-1 text-sm font-medium"
      :class="
        isSelected(day.value)
          ? 'border-gray-900 bg-gray-900 text-white'
          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
      "
      @click="toggle(day.value)"
    >
      {{ day.label }}
    </button>
  </div>
</template>
