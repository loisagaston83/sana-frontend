import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { authGuard } from './guard'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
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
  ],
})

// authGuard instancia useAuthStore() adentro: a nivel módulo Pinia podría no
// estar activo (main.ts evalúa el import de router antes de createPinia). Corre
// post-mount, con Pinia ya activo. Contrato y reglas en src/router/guard.ts.
router.beforeEach(authGuard)

export default router
