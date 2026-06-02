<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { getCsrfCookie, forgotPassword } from '../service/authApi'
import { getAuthErrorMessage } from '../errorMessages'

const email = ref('')
const loading = ref(false)
const sent = ref(false)
const errorMsg = ref('')

async function onSubmit() {
  if (loading.value) return
  errorMsg.value = ''
  loading.value = true
  try {
    await getCsrfCookie()
    await forgotPassword(email.value)
    sent.value = true
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 429) {
      errorMsg.value = 'Demasiados intentos. Esperá una hora e intentá de nuevo.'
    } else {
      errorMsg.value = getAuthErrorMessage(error)
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div class="w-full max-w-sm rounded-lg bg-white p-8 shadow">
      <h1 class="mb-6 text-center text-2xl font-bold text-gray-900">SANA</h1>

      <template v-if="!sent">
        <p class="mb-4 text-sm text-gray-600">
          Ingresá tu email y te enviaremos instrucciones para restablecer tu contraseña.
        </p>

        <p
          v-if="errorMsg"
          data-test="forgot-error"
          class="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {{ errorMsg }}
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
              data-test="forgot-email"
              class="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            data-test="forgot-submit"
            class="w-full rounded bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {{ loading ? 'Enviando...' : 'Enviar instrucciones' }}
          </button>
        </form>
      </template>

      <p
        v-else
        data-test="forgot-sent"
        class="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
      >
        Si el correo está registrado, te enviamos instrucciones para restablecer tu contraseña.
        Revisá tu bandeja de entrada.
      </p>

      <p class="mt-4 text-center text-sm">
        <RouterLink to="/login" class="text-gray-600 underline hover:text-gray-900">
          Volver a iniciar sesión
        </RouterLink>
      </p>
    </div>
  </main>
</template>
