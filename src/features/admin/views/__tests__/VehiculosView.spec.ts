import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import VehiculosView from '../VehiculosView.vue'
import * as vehiclesApi from '../../service/vehiclesApi'
import { byTestId } from '@/shared/test/helpers'
import type { VehicleListItem } from '../../types/vehicle'

/**
 * (U-1a front) Tabla de vehiculos del operador activo. La vista hace fetch en
 * onMounted (estado local, patron UsuariosView/GeneradoresView) y cubre 4 estados:
 * loading, exito, vacio y error. El service vehiclesApi se mockea (sujeto = la vista).
 *
 * Columnas: Patente / Tipo / Capacidad (kg) / Estado. uuid es key, no se muestra.
 * status y vehicle_type se renderizan crudos.
 */
vi.mock('../../service/vehiclesApi')

const items: VehicleListItem[] = [
  {
    uuid: 'v-1',
    plate: 'AA101BC',
    brand: 'Mercedes-Benz',
    model: 'Atego 1726',
    year: 2021,
    vehicle_type: 'truck_large',
    max_capacity_kg: '4500.00',
    status: 'active',
  },
  {
    uuid: 'v-2',
    plate: 'AA105BG',
    brand: 'Scania',
    model: 'P 280',
    year: 2019,
    vehicle_type: 'truck_small',
    max_capacity_kg: '1800.00',
    status: 'in_maintenance',
  },
]

describe('VehiculosView — tabla de vehiculos (U-1a)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loading: muestra el indicador antes de resolver el fetch', () => {
    // promesa pendiente: el fetch no resuelve dentro del test
    vi.mocked(vehiclesApi.listVehicles).mockReturnValue(new Promise(() => {}))
    const wrapper = mount(VehiculosView)
    expect(byTestId(wrapper, 'vehiculos-loading').exists()).toBe(true)
    expect(byTestId(wrapper, 'vehiculo-row').exists()).toBe(false)
  })

  it('exito: renderiza una fila por item con plate/vehicle_type/max_capacity_kg/status', async () => {
    vi.mocked(vehiclesApi.listVehicles).mockResolvedValue(items)
    const wrapper = mount(VehiculosView)
    await flushPromises()

    expect(byTestId(wrapper, 'vehiculos-home').exists()).toBe(true) // contenedor preservado
    const rows = wrapper.findAll('[data-test="vehiculo-row"]')
    expect(rows).toHaveLength(2)
    expect(rows[0]!.text()).toContain('AA101BC')
    expect(rows[0]!.text()).toContain('truck_large')
    expect(rows[0]!.text()).toContain('4500.00')
    expect(rows[0]!.text()).toContain('active')
    expect(byTestId(wrapper, 'vehiculos-loading').exists()).toBe(false)
    expect(byTestId(wrapper, 'vehiculos-empty').exists()).toBe(false)
    expect(byTestId(wrapper, 'vehiculos-error').exists()).toBe(false)
  })

  it('vacio: lista vacia muestra empty y ninguna fila', async () => {
    vi.mocked(vehiclesApi.listVehicles).mockResolvedValue([])
    const wrapper = mount(VehiculosView)
    await flushPromises()

    expect(byTestId(wrapper, 'vehiculos-empty').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="vehiculo-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'vehiculos-error').exists()).toBe(false)
  })

  it('error: si el fetch rechaza muestra error y ninguna fila', async () => {
    vi.mocked(vehiclesApi.listVehicles).mockRejectedValue(new Error('500'))
    const wrapper = mount(VehiculosView)
    await flushPromises()

    expect(byTestId(wrapper, 'vehiculos-error').exists()).toBe(true)
    expect(wrapper.findAll('[data-test="vehiculo-row"]')).toHaveLength(0)
    expect(byTestId(wrapper, 'vehiculos-loading').exists()).toBe(false)
  })
})
