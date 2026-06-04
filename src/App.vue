<script setup lang="ts">
import { useRoute, RouterView } from 'vue-router'
import AppShell from '@/shared/components/AppShell.vue'

// Integracion U6: las rutas autenticadas de area (meta.shell) se renderizan dentro
// de AppShell (header, nav por can(), operador, logout). Login/password/activar/403
// quedan SIN shell (pantallas standalone). meta.shell se marca en router/index.ts.
const route = useRoute()
</script>

<template>
  <AppShell v-if="route.meta.shell">
    <RouterView />
  </AppShell>
  <RouterView v-else />
</template>

<style></style>
