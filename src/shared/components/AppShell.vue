<script setup lang="ts">
// STUB (RED de T025): minimo, sin shell. El GREEN (T026) implementa el indicador de
// operador, la nav filtrada por can() y el logout. Render minimo -> los asserts del
// spec fallan -> RED por asercion (compila contra este stub).
defineOptions({ name: 'AppShell' })
</script>

<template>
  <div data-test="app-shell" />
</template>
