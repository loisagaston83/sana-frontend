import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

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
  ],
})

router.beforeEach((to) => {
  // useAuthStore() se INSTANCIA acá dentro: a nivel módulo Pinia podría no
  // estar activo (main.ts evalúa el import de router antes de createPinia).
  // El guard corre post-mount, con Pinia ya activo.
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.name === 'login' && authStore.isAuthenticated) {
    return { name: 'home' }
  }
  return true
})

export default router
