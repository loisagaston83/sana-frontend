import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import AppShell from '../AppShell.vue'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { useOperatorStore } from '@/shared/stores/operatorStore'

/**
 * (T025) RED del shell autenticado. Primer test de COMPONENTE del repo:
 * pinia real + sembrado de stores + mount con RouterLink stubeado + useRouter
 * mockeado (espia push). Stub AppShell.vue render minimo -> asserts fallan -> RED.
 *
 * Cubre FRONT-004/007/009: indicador de operador, nav filtrada por can(), logout.
 * Switch (visible+accion con hasMultiple) DIFERIDO con T027 (ver it.todo).
 */
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
}))

function mountShell() {
  return mount(AppShell, {
    global: { stubs: { RouterLink: true } },
  })
}

const unOperador = [{ id: 1, uuid: 'op-uuid-1', name: 'Planta Norte' }]

describe('AppShell — shell autenticado (T025)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('muestra el operador activo (operatorStore.active.name)', () => {
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    const wrapper = mountShell()
    expect(wrapper.get('[data-test="shell-operator"]').text()).toContain('Planta Norte')
  })

  it('switch oculto con un solo operador (!hasMultiple)', () => {
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    const wrapper = mountShell()
    expect(wrapper.find('[data-test="shell-switch"]').exists()).toBe(false)
  })

  // it.todo: switch visible + accion (setActive->reloadContext->resolveLanding) con
  // hasMultiple -> DIFERIDO T027 (bloqueado por deuda del back, switchTo sin cablear).
  it.todo('switch visible + cambia de operador con hasMultiple (DIFERIDO T027)')

  it('nav filtrada por can(): solo user.view -> solo nav-admin', () => {
    const auth = useAuthStore()
    auth.permissions = ['user.view']
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    const wrapper = mountShell()
    expect(wrapper.find('[data-test="nav-admin"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-recolector"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-planta"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-gerencia"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-portal"]').exists()).toBe(false)
  })

  it('nav filtrada por can(): perms de recolector -> solo nav-recolector', () => {
    const auth = useAuthStore()
    auth.permissions = ['route.view_own', 'pickup.create', 'pickup.complete']
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    const wrapper = mountShell()
    expect(wrapper.find('[data-test="nav-recolector"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-admin"]').exists()).toBe(false)
  })

  it('logout: el click llama authStore.logout y redirige a /login', async () => {
    const auth = useAuthStore()
    const logoutSpy = vi.spyOn(auth, 'logout').mockResolvedValue()
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    const wrapper = mountShell()
    await wrapper.get('[data-test="logout-button"]').trigger('click')
    expect(logoutSpy).toHaveBeenCalledOnce()
    expect(push).toHaveBeenCalledWith('/login')
  })
})
