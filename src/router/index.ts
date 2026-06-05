import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { authGuard } from './guard'

// routes exportado para test de ruteo aislado (T029): el spec arma un router de
// memoria con estas MISMAS rutas. Registrar acá una ruta nueva la cubre el test.
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/features/admin/views/AdminHome.vue'),
    meta: { requiresAuth: true, permission: 'user.view', shell: true },
  },
  {
    path: '/recolector',
    name: 'recolector',
    component: () => import('@/features/recolector/views/RutaDelDiaView.vue'),
    // SIN shell: el Recolector usa su propio layout mobile-first (ADR-0026), no el AppShell.
    meta: { requiresAuth: true, permission: 'route.view_own' },
  },
  {
    path: '/recolector/parada/:stopUuid',
    name: 'recolector-parada',
    component: () => import('@/features/recolector/views/ParadaView.vue'),
    // Captura del retiro: requiere pickup.complete (el back valida igual).
    meta: { requiresAuth: true, permission: 'pickup.complete' },
  },
  {
    path: '/planta',
    name: 'planta',
    component: () => import('@/features/planta/views/PlantaHome.vue'),
    meta: {
      requiresAuth: true,
      anyPermission: ['reception.create', 'reception.reconcile'],
      shell: true,
    },
  },
  {
    path: '/gerencia',
    name: 'gerencia',
    component: () => import('@/features/gerencia/views/GerenciaHome.vue'),
    meta: { requiresAuth: true, permission: 'dashboard.view', shell: true },
  },
  {
    path: '/portal',
    name: 'portal',
    component: () => import('@/features/portal/views/PortalHome.vue'),
    meta: {
      requiresAuth: true,
      anyPermission: ['troquel.view', 'report.view'],
      shell: true,
    },
  },
  {
    path: '/gestion/usuarios',
    name: 'gestion-usuarios',
    component: () => import('@/features/admin/views/UsuariosView.vue'),
    meta: { requiresAuth: true, permission: 'user.view', shell: true },
  },
  {
    path: '/gestion/generadores',
    name: 'gestion-generadores',
    component: () => import('@/features/admin/views/GeneradoresView.vue'),
    meta: { requiresAuth: true, permission: 'generator.view', shell: true },
  },
  {
    path: '/gestion/generadores/nuevo',
    name: 'gestion-generadores-nuevo',
    component: () => import('@/features/admin/views/GeneradorFormView.vue'),
    meta: { requiresAuth: true, permission: 'generator.create', shell: true },
  },
  {
    path: '/gestion/generadores/:uuid',
    name: 'gestion-generadores-detalle',
    component: () => import('@/features/admin/views/GeneradorDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'generator.view', shell: true },
  },
  {
    path: '/gestion/generadores/:uuid/editar',
    name: 'gestion-generadores-editar',
    component: () => import('@/features/admin/views/GeneradorFormView.vue'),
    meta: { requiresAuth: true, permission: 'generator.update', shell: true },
  },
  {
    path: '/gestion/vehiculos',
    name: 'gestion-vehiculos',
    component: () => import('@/features/admin/views/VehiculosView.vue'),
    meta: { requiresAuth: true, permission: 'vehicle.view', shell: true },
  },
  {
    path: '/gestion/vehiculos/nuevo',
    name: 'gestion-vehiculos-nuevo',
    component: () => import('@/features/admin/views/VehiculoFormView.vue'),
    meta: { requiresAuth: true, permission: 'vehicle.create', shell: true },
  },
  {
    path: '/gestion/vehiculos/:uuid',
    name: 'gestion-vehiculos-detalle',
    component: () => import('@/features/admin/views/VehiculoDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'vehicle.view', shell: true },
  },
  {
    path: '/gestion/vehiculos/:uuid/editar',
    name: 'gestion-vehiculos-editar',
    component: () => import('@/features/admin/views/VehiculoFormView.vue'),
    meta: { requiresAuth: true, permission: 'vehicle.update', shell: true },
  },
  {
    path: '/gestion/choferes',
    name: 'gestion-choferes',
    component: () => import('@/features/admin/views/ChoferesView.vue'),
    meta: { requiresAuth: true, permission: 'driver.view', shell: true },
  },
  {
    path: '/gestion/choferes/nuevo',
    name: 'gestion-choferes-nuevo',
    component: () => import('@/features/admin/views/ChoferFormView.vue'),
    meta: { requiresAuth: true, permission: 'driver.create', shell: true },
  },
  {
    path: '/gestion/choferes/:uuid',
    name: 'gestion-choferes-detalle',
    component: () => import('@/features/admin/views/ChoferDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'driver.view', shell: true },
  },
  {
    path: '/gestion/choferes/:uuid/editar',
    name: 'gestion-choferes-editar',
    component: () => import('@/features/admin/views/ChoferFormView.vue'),
    meta: { requiresAuth: true, permission: 'driver.update', shell: true },
  },
  {
    path: '/gestion/plantas',
    name: 'gestion-plantas',
    component: () => import('@/features/admin/views/PlantasView.vue'),
    meta: { requiresAuth: true, permission: 'plant.view', shell: true },
  },
  {
    path: '/gestion/plantas/nuevo',
    name: 'gestion-plantas-nuevo',
    component: () => import('@/features/admin/views/PlantaFormView.vue'),
    meta: { requiresAuth: true, permission: 'plant.create', shell: true },
  },
  {
    path: '/gestion/plantas/:uuid',
    name: 'gestion-plantas-detalle',
    component: () => import('@/features/admin/views/PlantaDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'plant.view', shell: true },
  },
  {
    path: '/gestion/plantas/:uuid/editar',
    name: 'gestion-plantas-editar',
    component: () => import('@/features/admin/views/PlantaFormView.vue'),
    meta: { requiresAuth: true, permission: 'plant.update', shell: true },
  },
  {
    path: '/planificacion/rutas',
    name: 'planificacion-rutas',
    component: () => import('@/features/logistica/views/RutasView.vue'),
    meta: { requiresAuth: true, permission: 'route.view', shell: true },
  },
  {
    path: '/planificacion/rutas/nueva',
    name: 'planificacion-rutas-nueva',
    component: () => import('@/features/logistica/views/RutaFormView.vue'),
    meta: { requiresAuth: true, permission: 'route.create', shell: true },
  },
  {
    path: '/planificacion/rutas/:uuid',
    name: 'planificacion-rutas-detalle',
    component: () => import('@/features/logistica/views/RutaDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'route.view', shell: true },
  },
  {
    path: '/planificacion/rutas/:uuid/editar',
    name: 'planificacion-rutas-editar',
    component: () => import('@/features/logistica/views/RutaFormView.vue'),
    meta: { requiresAuth: true, permission: 'route.update', shell: true },
  },
  {
    path: '/planificacion/plantillas',
    name: 'planificacion-plantillas',
    component: () => import('@/features/logistica/views/PlantillasView.vue'),
    meta: { requiresAuth: true, permission: 'route_template.view', shell: true },
  },
  {
    path: '/planificacion/plantillas/nueva',
    name: 'planificacion-plantillas-nueva',
    component: () => import('@/features/logistica/views/PlantillaFormView.vue'),
    meta: { requiresAuth: true, permission: 'route_template.create', shell: true },
  },
  {
    path: '/planificacion/plantillas/:uuid',
    name: 'planificacion-plantillas-detalle',
    component: () => import('@/features/logistica/views/PlantillaDetalleView.vue'),
    meta: { requiresAuth: true, permission: 'route_template.view', shell: true },
  },
  {
    path: '/planificacion/plantillas/:uuid/editar',
    name: 'planificacion-plantillas-editar',
    component: () => import('@/features/logistica/views/PlantillaFormView.vue'),
    meta: { requiresAuth: true, permission: 'route_template.update', shell: true },
  },
  {
    path: '/planificacion/solicitudes',
    name: 'planificacion-solicitudes',
    component: () => import('@/features/logistica/views/SolicitudesView.vue'),
    meta: { requiresAuth: true, permission: 'pickup_request.view', shell: true },
  },
  {
    path: '/planificacion/solicitudes/nueva',
    name: 'planificacion-solicitudes-nueva',
    component: () => import('@/features/logistica/views/SolicitudFormView.vue'),
    meta: { requiresAuth: true, permission: 'pickup_request.create', shell: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/features/auth/views/LoginView.vue'),
  },
  {
    path: '/recuperar-password',
    name: 'forgot-password',
    component: () => import('@/features/auth/views/ForgotPasswordView.vue'),
  },
  {
    path: '/restablecer-password',
    name: 'reset-password',
    component: () => import('@/features/auth/views/ResetPasswordView.vue'),
  },
  {
    path: '/activar',
    name: 'activate',
    component: () => import('@/features/auth/views/ActivateView.vue'),
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/shared/components/Forbidden403.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// authGuard instancia useAuthStore() adentro: a nivel módulo Pinia podría no
// estar activo (main.ts evalúa el import de router antes de createPinia). Corre
// post-mount, con Pinia ya activo. Contrato y reglas en src/router/guard.ts.
router.beforeEach(authGuard)

export default router
