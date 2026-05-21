---
name: testing-vitest
description: Activar cuando la tarea involucra escribir, ejecutar o revisar tests del frontend Vue. Cuando el usuario pide tests, dice "agregá test al composable", "este componente necesita test", "el test falla", "cómo mockeo el axios", o cuando hay que reproducir un bug antes de fixearlo. Cubre Vitest, Vue Test Utils, mocks de Axios y Pinia, y patrones específicos de SANA.
---

# Skill: Testing Frontend (Vitest)

Stack: Vitest + Vue Test Utils. Configuración base ya incluida en `vitest.config.ts`.

## Qué testear

Sí:

- **Composables con lógica**: especialmente los de permisos por feature.
- **Servicios de API**: mockeando Axios.
- **Componentes con lógica condicional**, validaciones, o estados complejos.
- **Stores con acciones que mutan estado de forma no trivial**.
- **Bugfixes**: test que reproduce → fix → test verde.

No vale la pena:

- Componentes presentacionales sin lógica.
- Renderizar HTML estático.
- Re-testear `lodash` o axios.

## Estructura

Tests al lado del archivo testeado, con sufijo `.test.ts`:

```
features/manifest/
├── composables/
│   ├── useManifestList.ts
│   └── useManifestList.test.ts
├── service/
│   ├── manifest.api.ts
│   └── manifest.api.test.ts
└── hooks/
    ├── useManifestPermissions.ts
    └── useManifestPermissions.test.ts
```

## Patrón: composable de permisos

```ts
import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach } from 'vitest'
import { usePermissionsStore } from '@/shared/store/permissions'
import { useManifestPermissions } from './useManifestPermissions'

describe('useManifestPermissions', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('canCreate is true when user has manifest.create', () => {
    const p = usePermissionsStore()
    p.setPermissions(['manifest.create'])
    const { canCreate } = useManifestPermissions()
    expect(canCreate.value).toBe(true)
  })

  it('canCreate is false when user lacks the permission', () => {
    const p = usePermissionsStore()
    p.setPermissions(['manifest.view_all'])
    const { canCreate } = useManifestPermissions()
    expect(canCreate.value).toBe(false)
  })
})
```

## Patrón: servicio de API

```ts
import { vi, describe, it, expect, beforeEach } from 'vitest'
import { manifestApi } from './manifest.api'
import { api } from '@/config/axios'

vi.mock('@/config/axios', () => ({
  api: { get: vi.fn(), post: vi.fn() },
}))

describe('manifestApi.list', () => {
  beforeEach(() => vi.clearAllMocks())

  it('calls GET /api/manifests with filters as query', async () => {
    (api.get as any).mockResolvedValue({ data: { data: [] } })
    await manifestApi.list({ status: 'draft' })
    expect(api.get).toHaveBeenCalledWith('/api/manifests', {
      params: { status: 'draft' },
    })
  })
})
```

## Patrón: componente con lógica

```ts
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import ManifestList from './ManifestList.vue'
import { usePermissionsStore } from '@/shared/store/permissions'

describe('ManifestList', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('hides Nuevo button when user lacks manifest.create', () => {
    usePermissionsStore().setPermissions([])
    const wrapper = mount(ManifestList)
    expect(wrapper.find('[data-test="new-manifest-btn"]').exists()).toBe(false)
  })

  it('shows Nuevo button when user has permission', () => {
    usePermissionsStore().setPermissions(['manifest.create'])
    const wrapper = mount(ManifestList)
    expect(wrapper.find('[data-test="new-manifest-btn"]').exists()).toBe(true)
  })
})
```

## Convenciones

- **`data-test="..."`** para selectores de test. No usar clases CSS — son frágiles ante refactor visual.
- **No testear implementation details.** Testear el contrato del componente: dado un input, qué se ve / qué se emite.
- **Arrange-Act-Assert** visible con líneas en blanco.
- **Un test = un comportamiento.** Si necesitás cubrir 5 casos, son 5 tests, no uno con 5 asserts.
- **Nombres descriptivos** que se lean como spec.

## Comandos

```bash
npm run test:unit                  # todos en watch mode
npm run test:unit -- --run         # todos, una vez
npm run test:unit ManifestList     # filtrar por nombre
npm run test:unit -- --coverage    # cobertura
```

## Mocks útiles

```ts
// Router
import { createRouter, createMemoryHistory } from 'vue-router'
const router = createRouter({ history: createMemoryHistory(), routes: [] })
mount(Component, { global: { plugins: [router] } })

// I18n / providers
mount(Component, { global: { stubs: ['router-link'] } })

// Async data
vi.mock('@/features/manifest/service/manifest.api', () => ({
  manifestApi: {
    list: vi.fn().mockResolvedValue({ data: [] }),
  },
}))
```

## Qué evitar

- Tests acoplados al markup (selectores por clase Tailwind).
- Snapshots de componentes grandes — los rompe cualquier cambio cosmético.
- Mockear lo que se está testeando.
- Tests que dependen del orden de ejecución.
- `console.log` o `console.dir` en tests committeados.
