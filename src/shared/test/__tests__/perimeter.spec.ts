import { describe, it, expect } from 'vitest'
import { ESLint } from 'eslint'

/**
 * T006 — RED del perimetro Art. VIII (regla ESLint roles fuera de landing).
 *
 * Mecanica (decision A, cerrada): Vitest orquesta la API Node de ESLint
 * (new ESLint().lintText) sobre fixtures INLINE (string), con filePath simulado.
 * NO se crea archivo fixture en disco -> no toca tsconfig ni ignores.
 *
 * Contrato del perimetro (lo implementa T009-GREEN en eslint.config.ts):
 *   PROHIBE el member-access a `roles` del store de auth FUERA de
 *   features/auth/landing.ts (regla no-restricted-syntax).
 *   Hoy la regla NO existe -> el caso positivo da 0 mensajes -> RED legitimo.
 *
 * Verificacion de causa del rojo: el primer test prueba que new ESLint()
 * resuelve la flat config del repo (una regla built-in marca). Si ese test
 * pasa y el positivo falla por "esperaba >0, hubo 0", el rojo es por REGLA
 * AUSENTE, no por config no cargada ni por lintText roto.
 */

const PERIMETER_RULE = 'no-restricted-syntax'

// filePath simulado FUERA de landing.ts (modulo plausible del repo).
const FILE_PATH_OUTSIDE_LANDING = 'src/features/gerencia/foo.ts'

// Patron REAL de produccion (dos pasos): instancia en variable, luego .roles.
const FIXTURE_ROLES_ACCESS = `import { useAuthStore } from '@/features/auth/stores/useAuthStore'
export const authStore = useAuthStore()
export const r = authStore.roles
`

// Mismo patron pero sobre .user (miembro que SI existe): guarda de especificidad.
const FIXTURE_USER_ACCESS = `import { useAuthStore } from '@/features/auth/stores/useAuthStore'
export const authStore = useAuthStore()
export const u = authStore.user
`

// Viola una regla built-in YA activa (no-unused-vars): prueba que la config cargo.
const FIXTURE_CONFIG_PROBE = `const unusedVariable = 1
`

async function lint(code: string, filePath: string) {
  const eslint = new ESLint()
  const [result] = await eslint.lintText(code, { filePath })
  if (!result) throw new Error('lintText returned no result')
  return result.messages
}

describe('perimetro Art. VIII — regla ESLint roles fuera de landing (T006)', () => {
  it('la flat config del repo se carga en el entorno de test (guarda de causa del rojo)', async () => {
    const messages = await lint(FIXTURE_CONFIG_PROBE, FILE_PATH_OUTSIDE_LANDING)
    // Si esto es 0 (o lintText tira), new ESLint() no cargo eslint.config.ts ->
    // cualquier rojo de los tests siguientes seria FALSO (config ausente, no regla ausente).
    expect(messages.length).toBeGreaterThan(0)
  })

  it('marca el member-access a roles del store fuera de landing.ts (RED hasta T009)', async () => {
    const messages = await lint(FIXTURE_ROLES_ACCESS, FILE_PATH_OUTSIDE_LANDING)
    const perimeterHits = messages.filter((m) => m.ruleId === PERIMETER_RULE)
    expect(perimeterHits.length).toBeGreaterThan(0)
  })

  it('NO marca el member-access a user (guarda de especificidad: la regla es de .roles, no de cualquier .member)', async () => {
    const messages = await lint(FIXTURE_USER_ACCESS, FILE_PATH_OUTSIDE_LANDING)
    const perimeterHits = messages.filter((m) => m.ruleId === PERIMETER_RULE)
    expect(perimeterHits.length).toBe(0)
  })
})
