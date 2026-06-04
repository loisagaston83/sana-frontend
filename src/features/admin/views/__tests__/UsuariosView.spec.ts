import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import UsuariosView from '../UsuariosView.vue'
import * as usersApi from '../../service/usersApi'
import { byTestId } from '@/shared/test/helpers'
import type { UserListItem } from '../../types/user'

/**
 * (U-1a front) Tabla de usuarios del operador activo. La vista hace fetch en
 * onMounted (estado local, patron LoginView) y cubre 4 estados: loading, exito,
 * vacio y error. El service usersApi se mockea (sujeto = la vista).
 */
vi.mock('../../service/usersApi')

const items: UserListItem[] = [
  { uuid: 'u-1', name: 'Ana Operadora', email: 'ana@sana.test', status: 'active' },
  { uuid: 'u-2', name: 'Beto Pendiente', email: 'beto@sana.test', status: 'pending_activation' },
]

describe('UsuariosView — tabla de usuarios (U-1a)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loading: muestra el indicador antes de resolver el fetch', () => {
    // promesa pendiente: el fetch no resuelve dentro del test
    vi.mocked(usersApi.listUsers).mockReturnValue(new Promise(() => {}))
    const wrapper = mount(UsuariosView)
    expect(byTestId(wrapper, 'usuarios-loading').exists()).toBe(true)
    expect(byTestId(wrapper, 'usuario-row').exists()).toBe(false)
  })

  it('exito: renderiza una fila por item con name/email/status', async () => {
    vi.mocked(usersApi.listUsers).mockResolvedValue(items)
    const wrapper = mount(UsuariosView)
    await flushPromises()

    expect(byTestId(wrapper, 'usuarios-home').exists()).toBe(true) // contenedor preservado
    const rows = wrapper.findAll('[data-test="usuario-row"]')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('Ana Operadora')
    expect(rows[0]!.text()).toContain('ana@sana.test')
    expect(rows[0]!.text()).toContain('active')
    expect(byTestId(wrapper, 'usuarios-loading').exists()).toBe(false)
    expect(byTestId(wrapper, 'usuarios-empty').exists()).toBe(false)
    expect(byTestId(wrapper, 'usuarios-error').exists()).toBe(false)
  })

  it('vacio: lista vacia muestra empty y ninguna fila', async () => {
    vi.mocked(usersApi.listUsers).mockResolvedValue([])
    const wrapper = mount(UsuariosView)
    await flushPromises()

    expect(byTestId(wrapper, 'usuarios-empty').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="usuario-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'usuarios-error').exists()).toBe(false)
  })

  it('error: si el fetch rechaza muestra error y ninguna fila', async () => {
    vi.mocked(usersApi.listUsers).mockRejectedValue(new Error('500'))
    const wrapper = mount(UsuariosView)
    await flushPromises()

    expect(byTestId(wrapper, 'usuarios-error').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="usuario-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'usuarios-loading').exists()).toBe(false)
  })
})
