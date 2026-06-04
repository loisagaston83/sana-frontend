<script setup lang="ts">
/**
 * Campo de formulario reutilizable: label + control (slot) + mensaje de error.
 * Pensado para los formularios de gestion (alta/edicion de las entidades de dominio).
 * El control va en el slot por defecto (input/select/textarea nativo) para no
 * acoplar el wrapper a un tipo de input.
 */
defineProps<{
  label: string
  error?: string
  htmlFor?: string
  required?: boolean
}>()
</script>

<template>
  <div>
    <label :for="htmlFor" class="mb-1 block text-sm font-medium text-gray-700">
      {{ label }}<span v-if="required" class="text-red-600"> *</span>
    </label>
    <slot />
    <p v-if="error" class="mt-1 text-xs text-red-600" :data-test="`error-${htmlFor}`">
      {{ error }}
    </p>
  </div>
</template>
