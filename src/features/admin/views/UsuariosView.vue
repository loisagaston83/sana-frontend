<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { listUsers } from '../service/usersApi'
import type { UserListItem } from '../types/user'

defineOptions({ name: 'UsuariosView' })

// Estado local (patron LoginView): la vista hace el fetch en onMounted y maneja
// loading/error/items con refs. Sin store ni composable (U-1a read-only). La
// autorizacion ya esta gateada por la ruta (can:user.view) y el sidebar; no se
// evalua permiso en el template.
const items = ref<UserListItem[]>([])
const loading = ref(true)
const error = ref(false)

onMounted(async () => {
  try {
    items.value = await listUsers()
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="rounded-lg bg-white p-8 shadow" data-test="usuarios-home">
    <h1 class="text-lg font-semibold text-gray-900">Usuarios</h1>

    <p v-if="loading" data-test="usuarios-loading" class="mt-4 text-sm text-gray-500">
      Cargando usuarios...
    </p>

    <p
      v-else-if="error"
      data-test="usuarios-error"
      class="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      No se pudieron cargar los usuarios. Intentá de nuevo.
    </p>

    <p v-else-if="items.length === 0" data-test="usuarios-empty" class="mt-4 text-sm text-gray-500">
      No hay usuarios para mostrar.
    </p>

    <table v-else class="mt-4 w-full text-left text-sm">
      <thead>
        <tr class="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-400">
          <th class="py-2 pr-4 font-semibold">Nombre</th>
          <th class="py-2 pr-4 font-semibold">Email</th>
          <th class="py-2 font-semibold">Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="user in items"
          :key="user.uuid"
          data-test="usuario-row"
          class="border-b border-gray-100"
        >
          <td class="py-2 pr-4 text-gray-900">{{ user.name }}</td>
          <td class="py-2 pr-4 text-gray-600">{{ user.email }}</td>
          <td class="py-2 text-gray-600">{{ user.status }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
