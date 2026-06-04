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

// Seccion Gestion (Administrativo). Flags computados en script via can()/canAny()
// del store (FRONT-003: autorizacion por permiso, nunca por rol); el template solo
// lee booleanos. 'flota' agrupa vehiculos+choferes (sub-grupo visual anidado).
const gestion = computed(() => ({
  show: auth.canAny(['user.view', 'generator.view', 'vehicle.view', 'driver.view', 'plant.view']),
  usuarios: auth.can('user.view'),
  generadores: auth.can('generator.view'),
  flota: auth.canAny(['vehicle.view', 'driver.view']),
  vehiculos: auth.can('vehicle.view'),
  choferes: auth.can('driver.view'),
  plantas: auth.can('plant.view'),
}))

// Sección Planificación (SANA-3, Administrativo). Mismo criterio: visible por permiso.
const planificacion = computed(() => ({
  show: auth.canAny(['route.view', 'route_template.view', 'pickup_request.view']),
  rutas: auth.can('route.view'),
  plantillas: auth.can('route_template.view'),
  solicitudes: auth.can('pickup_request.view'),
}))

async function onLogout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="flex min-h-screen bg-gray-100">
    <aside class="flex w-64 flex-col border-r border-gray-200 bg-white">
      <div class="px-6 py-4">
        <span class="text-xl font-bold text-gray-900">SANA</span>
      </div>

      <nav class="flex flex-1 flex-col gap-1 px-3">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :data-test="item.test"
          class="rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        >
          {{ item.label }}
        </RouterLink>

        <div v-if="gestion.show" data-test="nav-gestion" class="mt-4">
          <p class="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Gestión
          </p>
          <RouterLink
            v-if="gestion.usuarios"
            to="/gestion/usuarios"
            data-test="nav-usuarios"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Usuarios
          </RouterLink>
          <RouterLink
            v-if="gestion.generadores"
            to="/gestion/generadores"
            data-test="nav-generadores"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Generadores
          </RouterLink>

          <div v-if="gestion.flota" data-test="nav-flota" class="mt-2">
            <p class="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Flota
            </p>
            <RouterLink
              v-if="gestion.vehiculos"
              to="/gestion/vehiculos"
              data-test="nav-vehiculos"
              class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              Vehículos
            </RouterLink>
            <RouterLink
              v-if="gestion.choferes"
              to="/gestion/choferes"
              data-test="nav-choferes"
              class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            >
              Choferes
            </RouterLink>
          </div>

          <RouterLink
            v-if="gestion.plantas"
            to="/gestion/plantas"
            data-test="nav-plantas"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Plantas
          </RouterLink>
        </div>

        <div v-if="planificacion.show" data-test="nav-planificacion" class="mt-4">
          <p class="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Planificación
          </p>
          <RouterLink
            v-if="planificacion.rutas"
            to="/planificacion/rutas"
            data-test="nav-rutas"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Rutas
          </RouterLink>
          <RouterLink
            v-if="planificacion.plantillas"
            to="/planificacion/plantillas"
            data-test="nav-plantillas"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Plantillas
          </RouterLink>
          <RouterLink
            v-if="planificacion.solicitudes"
            to="/planificacion/solicitudes"
            data-test="nav-solicitudes"
            class="block rounded px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            Solicitudes
          </RouterLink>
        </div>
      </nav>

      <div class="mt-auto flex flex-col gap-2 border-t border-gray-200 px-3 py-4">
        <span
          v-if="operatorStore.active"
          data-test="shell-operator"
          class="px-3 text-sm text-gray-700"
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
    </aside>

    <main class="flex-1 px-6 py-8">
      <slot />
    </main>
  </div>
</template>
