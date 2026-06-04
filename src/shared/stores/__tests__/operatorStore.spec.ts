import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useOperatorStore } from '../operatorStore'
import type { Operator } from '@/features/auth/types/operator'

/**
 * T010 — Caracterizacion de operatorStore (SANA-1).
 *
 * Spec de caracterizacion VERDE de entrada: el store ya existe y funciona
 * (el interceptor de client.ts ya consume activeId). Este spec NO introduce
 * comportamiento; documenta y blinda el estado actual para cuando T014
 * (hydrate) y T027 (switch) lo toquen.
 *
 * Cubre FRONT-009 desde el lado del store: la API que useAuthStore.hydrate
 * necesita para auto-fijar el operador unico (hasMultiple, setActive, active).
 * El auto-fijado en si NO vive aca (es hydrate, T014).
 *
 * Persistencia (persist.pick:['activeId'], ADR-0013) queda FUERA: es config
 * declarativa y asertar el round-trip exigiria registrar el plugin en el test.
 */

const unOperador: Operator[] = [{ id: 1, uuid: 'op-uuid-1', name: 'Operador Uno' }]
const variosOperadores: Operator[] = [
  { id: 1, uuid: 'op-uuid-1', name: 'Operador Uno' },
  { id: 2, uuid: 'op-uuid-2', name: 'Operador Dos' },
]

describe('operatorStore — caracterizacion (T010)', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('estado inicial: available vacio, activeId null, active undefined, hasMultiple false', () => {
    const store = useOperatorStore()
    expect(store.available).toEqual([])
    expect(store.activeId).toBeNull()
    expect(store.active).toBeUndefined()
    expect(store.hasMultiple).toBe(false)
  })

  it('un solo operador: hasMultiple false (base del auto-fijado FRONT-009)', () => {
    const store = useOperatorStore()
    store.setAvailable(unOperador)
    expect(store.hasMultiple).toBe(false)
  })

  it('varios operadores: hasMultiple true (hay seleccion, no auto-fija)', () => {
    const store = useOperatorStore()
    store.setAvailable(variosOperadores)
    expect(store.hasMultiple).toBe(true)
  })

  it('setActive(id) + active: resuelve el Operator correcto por activeId', () => {
    const store = useOperatorStore()
    store.setAvailable(variosOperadores)
    store.setActive('op-uuid-2')
    expect(store.activeId).toBe('op-uuid-2')
    expect(store.active).toEqual({ id: 2, uuid: 'op-uuid-2', name: 'Operador Dos' })
  })

  it('setActive(id inexistente): active undefined, no rompe', () => {
    const store = useOperatorStore()
    store.setAvailable(unOperador)
    store.setActive('op-uuid-999')
    expect(store.active).toBeUndefined()
  })

  it('setActive(null): active undefined', () => {
    const store = useOperatorStore()
    store.setAvailable(unOperador)
    store.setActive(null)
    expect(store.active).toBeUndefined()
  })

  it('switchTo(id): deja activeId = id (sin tocar back, TODO pendiente)', async () => {
    const store = useOperatorStore()
    store.setAvailable(variosOperadores)
    await store.switchTo('op-uuid-1')
    expect(store.activeId).toBe('op-uuid-1')
  })
})
