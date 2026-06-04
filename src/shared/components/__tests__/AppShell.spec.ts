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

/**
 * (cabo D) Cobertura de la seccion Gestion (Administrativo) del spike de sidebar.
 * El codigo de produccion ya existe (gestion = computed en AppShell.vue), por lo
 * que estos tests nacen verdes; cada gate clave se valida ademas por mutacion
 * temporal de produccion (mutar -> rojo -> revertir), no commiteada.
 *
 * Gates (FRONT-003, autorizacion por permiso nunca por rol):
 *   nav-gestion   = canAny(['user.view','generator.view','vehicle.view','driver.view','plant.view'])
 *   nav-usuarios  = can('user.view')      | nav-generadores = can('generator.view')
 *   nav-flota     = canAny(['vehicle.view','driver.view'])  (sub-grupo visual anidado)
 *   nav-vehiculos = can('vehicle.view')   | nav-choferes    = can('driver.view')
 *   nav-plantas   = can('plant.view')
 */
describe('AppShell — seccion Gestion (cabo D)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  function seedShell(permissions: string[]) {
    const auth = useAuthStore()
    auth.permissions = permissions
    const op = useOperatorStore()
    op.setAvailable(unOperador)
    op.setActive('op-uuid-1')
    return mountShell()
  }

  it('sin ningun permiso de gestion: no renderiza la seccion ni sus items', () => {
    const wrapper = seedShell(['route.view_own'])
    expect(wrapper.find('[data-test="nav-gestion"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-usuarios"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-generadores"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-flota"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-vehiculos"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-choferes"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-plantas"]').exists()).toBe(false)
  })

  it('con los 5 permisos: renderiza la seccion completa', () => {
    const wrapper = seedShell([
      'user.view',
      'generator.view',
      'vehicle.view',
      'driver.view',
      'plant.view',
    ])
    expect(wrapper.find('[data-test="nav-gestion"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-usuarios"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-generadores"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-flota"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-vehiculos"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-choferes"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-plantas"]').exists()).toBe(true)
  })

  it('solo user.view: seccion + usuarios, sin flota ni el resto', () => {
    const wrapper = seedShell(['user.view'])
    expect(wrapper.find('[data-test="nav-gestion"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-usuarios"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-generadores"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-flota"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-vehiculos"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-choferes"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-plantas"]').exists()).toBe(false)
  })

  it('solo vehicle.view: seccion + flota + vehiculos, sin choferes', () => {
    const wrapper = seedShell(['vehicle.view'])
    expect(wrapper.find('[data-test="nav-gestion"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-flota"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-vehiculos"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-choferes"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-usuarios"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-generadores"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-plantas"]').exists()).toBe(false)
  })

  it('solo driver.view: seccion + flota + choferes, sin vehiculos', () => {
    const wrapper = seedShell(['driver.view'])
    expect(wrapper.find('[data-test="nav-gestion"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-flota"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-choferes"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="nav-vehiculos"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-usuarios"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-generadores"]').exists()).toBe(false)
    expect(wrapper.find('[data-test="nav-plantas"]').exists()).toBe(false)
  })
})
