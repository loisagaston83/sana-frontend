<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/useAuthStore'
import { getAuthErrorMessage, getAuthErrorCode } from '../errorMessages'
import { getCsrfCookie, resendActivation } from '../service/authApi'
import { landingForCurrentUser } from '../landing'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')
const showResend = ref(false)
const resendLoading = ref(false)
const resendDone = ref(false)

async function onSubmit() {
  if (loading.value) return
  errorMsg.value = ''
  showResend.value = false
  resendDone.value = false
  loading.value = true
  try {
    await authStore.login({ email: email.value, password: password.value })
    // hidratar identidad/permisos ANTES de resolver el landing (necesita roles).
    // multi-operador (sin operador fijado): hydrate no puebla roles -> /403 hasta T027.
    await authStore.hydrate()
    router.push(landingForCurrentUser(authStore))
  } catch (error) {
    errorMsg.value = getAuthErrorMessage(error)
    showResend.value = getAuthErrorCode(error) === 'account_not_activated'
  } finally {
    loading.value = false
  }
}

async function onResend() {
  if (resendLoading.value) return
  resendLoading.value = true
  try {
    await getCsrfCookie()
    await resendActivation(email.value)
  } catch {
    // best-effort: el mensaje al usuario es anti-enumeración igual; no exponemos
    // fallos (coherente con el silencio del back).
  } finally {
    resendLoading.value = false
    resendDone.value = true
  }
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div class="w-full max-w-sm rounded-lg bg-white p-8 shadow">
      <h1 class="mb-6 text-center text-2xl font-bold text-gray-900">SANA</h1>

      <p
        v-if="errorMsg"
        data-test="login-error"
        class="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {{ errorMsg }}
      </p>

      <div v-if="showResend && !resendDone" class="mb-4">
        <button
          type="button"
          :disabled="resendLoading"
          data-test="login-resend"
          class="w-full rounded border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          @click="onResend"
        >
          {{ resendLoading ? 'Reenviando...' : 'Reenviar email de activación' }}
        </button>
      </div>

      <p
        v-if="resendDone"
        data-test="login-resend-done"
        class="mb-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
      >
        Si tu cuenta está pendiente de activación, te reenviamos el email. Revisá tu bandeja.
      </p>

      <form class="space-y-4" @submit.prevent="onSubmit">
        <div>
          <label for="email" class="mb-1 block text-sm font-medium text-gray-700">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            autocomplete="username"
            required
            data-test="login-email"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
          />
        </div>

        <div>
          <label for="password" class="mb-1 block text-sm font-medium text-gray-700"
            >Contraseña</label
          >
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
            data-test="login-password"
            class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          data-test="login-submit"
          class="w-full rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>

      <p class="mt-4 text-center text-sm">
        <RouterLink
          to="/recuperar-password"
          data-test="login-forgot-link"
          class="text-gray-600 underline hover:text-gray-900"
        >
          ¿Olvidaste tu contraseña?
        </RouterLink>
      </p>
    </div>
  </main>
</template>
