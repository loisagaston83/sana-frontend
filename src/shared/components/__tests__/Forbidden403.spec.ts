import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import Forbidden403 from '../Forbidden403.vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'

/**
 * (cabo A) Fix del dead-end loop de /403. El boton de la pantalla 403 debia
 * cerrar sesion en vez de rebotar a '/' (que para super-admin sin permiso
 * volvia a /403). Mismo harness que AppShell.spec: pinia real + useRouter
 * mockeado (espia push) + spy sobre auth.logout.
 */
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
}))

function mountForbidden() {
  return mount(Forbidden403, {
    global: { stubs: { RouterLink: true } },
  })
}

describe('Forbidden403 — el boton cierra sesion (cabo A)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('click en forbidden-back: llama authStore.logout once', async () => {
    const auth = useAuthStore()
    const logoutSpy = vi.spyOn(auth, 'logout').mockResolvedValue()
    const wrapper = mountForbidden()
    await wrapper.get('[data-test="forbidden-back"]').trigger('click')
    expect(logoutSpy).toHaveBeenCalledOnce()
  })

  it('click en forbidden-back: redirige a /login (no a /)', async () => {
    const auth = useAuthStore()
    vi.spyOn(auth, 'logout').mockResolvedValue()
    const wrapper = mountForbidden()
    await wrapper.get('[data-test="forbidden-back"]').trigger('click')
    expect(push).toHaveBeenCalledWith('/login')
  })
})
