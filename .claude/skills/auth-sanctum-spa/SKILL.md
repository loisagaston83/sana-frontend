---
name: auth-sanctum-spa
description: Activar cuando la tarea toca autenticación, login, logout, sesión, CSRF, cookies, permisos en el front, operador activo, o protección de rutas. También cuando el usuario menciona Sanctum, "interceptor de axios", "withCredentials", "el composable de permisos", "el guard del router", "este usuario no ve la opción". Cubre el lado SPA del flujo cookie-based de Sanctum.
---

# Skill: Autenticación SPA (Sanctum cookie-based)

Lado frontend del flujo cookie-based descrito en la skill `auth-sanctum-spatie` del back. Si modificás algo de auth, leela junto con la del back.

## Configuración de Axios

`src/api/client.ts`:

```ts
import axios from 'axios'
import { env } from '@/config/env'

export const api = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,     // CRÍTICO — sin esto no se manda la cookie
  withXSRFToken: true,       // axios v1.4+: lee XSRF-TOKEN y manda como header
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// Interceptor para inyectar operador activo
api.interceptors.request.use((config) => {
  const operatorStore = useOperatorStore()
  const activeId = operatorStore.activeId
  if (activeId) {
    config.headers['X-Operator-Id'] = activeId
  }
  return config
})

// Interceptor de respuesta para errores comunes
api.interceptors.response.use(
  r => r,
  (error) => {
    if (error.response?.status === 401) {
      // Sesión expirada — limpiar y redirigir
      const authStore = useAuthStore()
      authStore.clear()
      router.push('/login')
    }
    if (error.response?.status === 419) {
      // CSRF token mismatch — ocurre si la cookie XSRF expiró
      console.warn('CSRF mismatch — pidiendo nueva cookie')
    }
    return Promise.reject(error)
  }
)
```

## Flujo de login

```ts
// src/features/auth/service/auth.api.ts
export const authApi = {
  csrf:    () => api.get('/sanctum/csrf-cookie'),
  login:   (creds: Credentials) => api.post('/login', creds),
  me:      () => api.get<MeResponse>('/api/auth/me'),
  logout:  () => api.post('/logout'),
}
```

```ts
// src/features/auth/composables/useLogin.ts
async function login(creds: Credentials) {
  await authApi.csrf()           // 1. Pedir cookie XSRF
  await authApi.login(creds)     // 2. Login, recibe cookie de sesión
  await loadProfile()            // 3. Hidratar usuario + permisos + operadores
}
```

**El orden importa**: csrf antes que login. Si te salteás csrf, el login devuelve 419.

## loadProfile vs fetchProfile

```ts
// src/features/user/composables/useProfile.ts
async function loadProfile() {
  const res = await authApi.me()
  userStore.setProfile(res.data)
  permissionsStore.setPermissions(res.data.permissions)   // ← clave
  operatorStore.setAvailable(res.data.operators)
  operatorStore.setActive(res.data.active_operator_id)
}

async function fetchProfile() {
  const res = await authApi.me()
  userStore.setProfile(res.data)
  // NO toca permissionsStore ni operatorStore
}
```

Usar `loadProfile` después de login y al iniciar la app. `fetchProfile` solo para refrescar nombre/email sin tocar permisos.

## permissionsStore — fuente de verdad de UI

```ts
// src/shared/stores/permissionsStore.ts
export const usePermissionsStore = defineStore('permissions', {
  state: () => ({
    permissions: [] as string[],
  }),
  getters: {
    has: (state) => (p: string) => state.permissions.includes(p),
    hasAny: (state) => (ps: string[]) => ps.some(p => state.permissions.includes(p)),
    hasAll: (state) => (ps: string[]) => ps.every(p => state.permissions.includes(p)),
  },
  actions: {
    setPermissions(ps: string[]) { this.permissions = ps },
    clear() { this.permissions = [] },
  },
})
```

**Nunca persistir este store** (`persist: false`). Los permisos siempre se vuelven a cargar al iniciar la app via `loadProfile()`.

## Composable de permisos por feature

Patrón obligatorio: cada feature tiene su `useXxxPermissions.ts`:

```ts
// src/features/manifest/hooks/useManifestPermissions.ts
import { computed } from 'vue'
import { usePermissionsStore } from '@/shared/stores/permissionsStore'

export function useManifestPermissions() {
  const p = usePermissionsStore()
  return {
    canCreate:    computed(() => p.has('manifest.create')),
    canApprove:   computed(() => p.has('manifest.approve')),
    canExport:    computed(() => p.has('manifest.export')),
    canViewAll:   computed(() => p.has('manifest.view_all')),
  }
}
```

Y se usa así en una vista:

```vue
<script setup lang="ts">
const { canCreate, canApprove } = useManifestPermissions()
</script>

<template>
  <button v-if="canCreate">Nuevo manifiesto</button>
  <button v-if="canApprove" @click="approve">Aprobar</button>
</template>
```

**Nunca en el template directamente**:

```vue
<!-- MAL -->
<button v-if="permissionsStore.has('manifest.create')">Nuevo</button>
```

El composable centraliza la regla. Si mañana "crear" requiere combinación de permisos, lo cambiás en un solo lugar.

## Protección de rutas (router guard)

```ts
// src/router/index.ts
{
  path: '/manifests/new',
  component: () => import('@/features/manifest/views/NewManifest.vue'),
  meta: { permissions: ['manifest.create'] },
}
```

```ts
router.beforeEach((to) => {
  const required = (to.meta.permissions as string[]) ?? []
  if (required.length === 0) return true
  const p = usePermissionsStore()
  if (!p.hasAny(required)) return '/403'
  return true
})
```

**Importante**: el guard se ejecuta DESPUÉS de `loadProfile()` al iniciar la app. Si refrescás la página estando logueado, antes del primer `beforeEach` hay que esperar a que `permissionsStore` esté hidratado. Patrón:

```ts
// src/main.ts
const initApp = async () => {
  try {
    await loadProfile()   // si hay cookie de sesión activa, se hidratan los permisos
  } catch {
    // no logueado, sigue de largo, el guard mandará a /login
  }
  app.use(router).mount('#app')
}
```

## Operador activo

```ts
// src/shared/stores/operatorStore.ts
export const useOperatorStore = defineStore('operator', {
  state: () => ({
    available: [] as Operator[],
    activeId: null as number | null,
  }),
  getters: {
    active: (s) => s.available.find(o => o.id === s.activeId),
    hasMultiple: (s) => s.available.length > 1,
  },
  actions: {
    setAvailable(ops: Operator[]) { this.available = ops },
    setActive(id: number | null) { this.activeId = id },
    async switchTo(id: number) {
      this.activeId = id
      // Notificar al back si querés persistir la preferencia
      // await api.patch('/api/auth/active-operator', { id })
    },
  },
  persist: {
    pick: ['activeId'],   // solo el id, los disponibles se rehidratan al login
  },
})
```

El interceptor de Axios ya lo lee y lo manda como header. Si cambia el operador activo, los siguientes requests van con el nuevo header automáticamente.

## Logout

```ts
async function logout() {
  await authApi.logout()
  authStore.clear()
  userStore.clear()
  permissionsStore.clear()
  operatorStore.$reset()
  router.push('/login')
}
```

No hay tokens que limpiar — la cookie la elimina el back.

## Qué NO hacer

- **No usar `localStorage` ni `sessionStorage` para sesión o permisos.** La cookie es la verdad. localStorage para preferencias UI no sensibles, nada más.
- **No evaluar `permissionsStore.has(...)` directo en templates.** Siempre via composable del feature.
- **No condicionar UI por nombre de rol** (`hasRole('Admin')`). Permisos siempre.
- **No olvidar `withCredentials: true`** en Axios. Causa #1 de "no me autentica y no entiendo por qué".
- **No persistir el `permissionsStore`.** Permisos se rehidratan al iniciar la app vía `loadProfile()`. Si los persistís y el admin cambia los permisos del usuario, el front muestra info obsoleta hasta que cierre sesión.
- **No mezclar `authApi.me()` con cargas de otros recursos al iniciar.** `/auth/me` primero; cualquier otra cosa después.

## Referencias

- Sanctum SPA: https://laravel.com/docs/sanctum#spa-authentication
- ADR-0002 en `docs/01-disenar/adr/`.
- ADR-0013 en `docs/01-disenar/adr/`.
- Skill `auth-sanctum-spatie` en el back.
