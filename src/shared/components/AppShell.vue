<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { useOperatorStore } from '@/shared/stores/operatorStore'

// RouterLink se usa como componente GLOBAL en el template (registrado por
// app.use(router)); NO se importa de 'vue-router' a proposito: el spec mockea
// ese modulo exportando solo useRouter (ver AppShell.spec). El contenido va por
// <slot/> para no depender de <RouterView> (App.vue envuelve las rutas auth).
defineOptions({ name: 'AppShell' })

const router = useRouter()
const auth = useAuthStore()
const operatorStore = useOperatorStore()

// Nav hardcodeada. DEUDA: derivar de las rutas + su meta.permission/anyPermission
// (router/index.ts) post-demo. Cada destino se muestra solo si el usuario tiene
// el/los permiso(s) — autorizacion por can()/canAny(), nunca por rol (FRONT-003).
const NAV = [
  { test: 'nav-admin', to: '/', label: 'Inicio', show: () => auth.can('user.view') },
  {
    test: 'nav-recolector',
    to: '/recolector',
    label: 'Recolector',
    show: () => auth.can('route.view_own'),
  },
  {
    test: 'nav-planta',
    to: '/planta',
    label: 'Planta',
    show: () => auth.canAny(['reception.create', 'reception.reconcile']),
  },
  {
    test: 'nav-gerencia',
    to: '/gerencia',
    label: 'Gerencia',
    show: () => auth.can('dashboard.view'),
  },
  {
    test: 'nav-portal',
    to: '/portal',
    label: 'Portal',
    show: () => auth.canAny(['troquel.view', 'report.view']),
  },
]
const navItems = computed(() => NAV.filter((item) => item.show()))

async function onLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <header class="bg-white shadow">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div class="flex items-center gap-6">
          <span class="text-xl font-bold text-gray-900">SANA</span>
          <nav class="flex items-center gap-4">
            <RouterLink
              v-for="item in navItems"
              :key="item.to"
              :to="item.to"
              :data-test="item.test"
              class="text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              {{ item.label }}
            </RouterLink>
          </nav>
        </div>

        <div class="flex items-center gap-4">
          <span
            v-if="operatorStore.active"
            data-test="shell-operator"
            class="text-sm text-gray-700"
          >
            {{ operatorStore.active.name }}
          </span>
          <button
            v-if="operatorStore.hasMultiple"
            type="button"
            data-test="shell-switch"
            class="rounded border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            Cambiar operador
          </button>
          <button
            type="button"
            data-test="logout-button"
            class="rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
            @click="onLogout"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-6 py-8">
      <slot />
    </main>
  </div>
</template>
