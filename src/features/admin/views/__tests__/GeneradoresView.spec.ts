import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import GeneradoresView from '../GeneradoresView.vue'
import * as generatorsApi from '../../service/generatorsApi'
import { byTestId } from '@/shared/test/helpers'
import type { GeneratorListItem } from '../../types/generator'

/**
 * (U-1a front) Tabla de generadores del operador activo. La vista hace fetch en
 * onMounted (estado local, patron UsuariosView) y cubre 4 estados: loading, exito,
 * vacio y error. El service generatorsApi se mockea (sujeto = la vista).
 *
 * Columnas (decision A): Razon social / CUIT / Categoria / Estado. uuid es key,
 * no se muestra. status se renderiza crudo (prospect/active/suspended/inactive).
 */
vi.mock('../../service/generatorsApi')

const items: GeneratorListItem[] = [
  {
    uuid: 'g-1',
    business_name: 'Hospital General San Martin',
    cuit: '30-72000001-1',
    category: 'hospital',
    size: 'large',
    sector: 'public',
    status: 'active',
  },
  {
    uuid: 'g-2',
    business_name: 'Clinica Modelo del Sur',
    cuit: '30-72000002-2',
    category: 'clinic',
    size: 'medium',
    sector: 'private',
    status: 'prospect',
  },
]

describe('GeneradoresView — tabla de generadores (U-1a)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loading: muestra el indicador antes de resolver el fetch', () => {
    // promesa pendiente: el fetch no resuelve dentro del test
    vi.mocked(generatorsApi.listGenerators).mockReturnValue(new Promise(() => {}))
    const wrapper = mount(GeneradoresView)
    expect(byTestId(wrapper, 'generadores-loading').exists()).toBe(true)
    expect(byTestId(wrapper, 'generador-row').exists()).toBe(false)
  })

  it('exito: renderiza una fila por item con business_name/cuit/category/status', async () => {
    vi.mocked(generatorsApi.listGenerators).mockResolvedValue(items)
    const wrapper = mount(GeneradoresView)
    await flushPromises()

    expect(byTestId(wrapper, 'generadores-home').exists()).toBe(true) // contenedor preservado
    const rows = wrapper.findAll('[data-test="generador-row"]')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('Hospital General San Martin')
    expect(rows[0]!.text()).toContain('30-72000001-1')
    expect(rows[0]!.text()).toContain('hospital')
    expect(rows[0]!.text()).toContain('active')
    expect(byTestId(wrapper, 'generadores-loading').exists()).toBe(false)
    expect(byTestId(wrapper, 'generadores-empty').exists()).toBe(false)
    expect(byTestId(wrapper, 'generadores-error').exists()).toBe(false)
  })

  it('vacio: lista vacia muestra empty y ninguna fila', async () => {
    vi.mocked(generatorsApi.listGenerators).mockResolvedValue([])
    const wrapper = mount(GeneradoresView)
    await flushPromises()

    expect(byTestId(wrapper, 'generadores-empty').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="generador-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'generadores-error').exists()).toBe(false)
  })

  it('error: si el fetch rechaza muestra error y ninguna fila', async () => {
    vi.mocked(generatorsApi.listGenerators).mockRejectedValue(new Error('500'))
    const wrapper = mount(GeneradoresView)
    await flushPromises()

    expect(byTestId(wrapper, 'generadores-error').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="generador-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'generadores-loading').exists()).toBe(false)
  })
})
