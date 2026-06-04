<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { getCsrfCookie, activate } from '../service/authApi'
import { getAuthErrorMessage } from '../errorMessages'

const route = useRoute()

// El mail apunta a /activar?token=XXX. Solo token, SIN email (a diferencia de reset).
const token = typeof route.query.token === 'string' ? route.query.token : ''
const validLink = token !== ''

const password = ref('')
const passwordConfirmation = ref('')
const loading = ref(false)
const done = ref(false)
const errorMsg = ref('')

async function onSubmit() {
  if (loading.value) return
  errorMsg.value = ''
  loading.value = true
  try {
    await getCsrfCookie()
    await activate({
      token,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })
    done.value = true
  } catch (error) {
    errorMsg.value = getAuthErrorMessage(error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div class="w-full max-w-sm rounded-lg bg-white p-8 shadow">
      <h1 class="mb-6 text-center text-2xl font-bold text-gray-900">SANA</h1>

      <template v-if="!validLink">
        <p
          data-test="activate-invalid-link"
          class="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          El enlace de activación es inválido o está incompleto.
        </p>
        <p class="text-center text-sm">
          <RouterLink to="/login" class="text-gray-600 underline hover:text-gray-900">
            Ir a iniciar sesión
          </RouterLink>
        </p>
      </template>

      <template v-else-if="done">
        <p
          data-test="activate-done"
          class="mb-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
        >
          Tu cuenta fue activada. Ya podés iniciar sesión con tu nueva contraseña.
        </p>
        <p class="text-center text-sm">
          <RouterLink to="/login" class="text-gray-600 underline hover:text-gray-900">
            Ir a iniciar sesión
          </RouterLink>
        </p>
      </template>

      <template v-else>
        <p class="mb-4 text-sm text-gray-600">Definí una contraseña para activar tu cuenta.</p>

        <p
          v-if="errorMsg"
          data-test="activate-error"
          class="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {{ errorMsg }}
        </p>

        <form class="space-y-4" @submit.prevent="onSubmit">
          <div>
            <label for="password" class="mb-1 block text-sm font-medium text-gray-700"
              >Contraseña</label
            >
            <input
              id="password"
              v-model="password"
              type="password"
              autocomplete="new-password"
              required
              minlength="8"
              data-test="activate-password"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
            />
          </div>

          <div>
            <label for="password_confirmation" class="mb-1 block text-sm font-medium text-gray-700"
              >Repetir contraseña</label
            >
            <input
              id="password_confirmation"
              v-model="passwordConfirmation"
              type="password"
              autocomplete="new-password"
              required
              minlength="8"
              data-test="activate-password-confirmation"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            data-test="activate-submit"
            class="w-full rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ loading ? 'Activando...' : 'Activar cuenta' }}
          </button>
        </form>
      </template>
    </div>
  </main>
</template>
