/**
 * Variables de entorno tipadas y validadas.
 *
 * Punto único de acceso a configuración del entorno. El resto del código
 * importa `env` desde acá, NUNCA import.meta.env directo (regla CLAUDE.md
 * L130).
 *
 * Validación en module load (fail-fast): si las variables están mal o
 * faltan, la app no arranca. Esto previene fallas silenciosas en runtime
 * que serían difíciles de diagnosticar.
 *
 * Ver:
 * - .env.example para documentación de cada variable.
 * - src/vite-env.d.ts para el tipado de import.meta.env.
 * - ADR-0011 para la decisión de Valibot.
 */
import * as v from 'valibot'

const envSchema = v.object({
  VITE_API_BASE_URL: v.pipe(
    v.string('VITE_API_BASE_URL debe ser un string.'),
    v.url('VITE_API_BASE_URL debe ser una URL válida (incluir http:// o https://).'),
  ),
  VITE_APP_DOMAIN: v.pipe(
    v.string('VITE_APP_DOMAIN debe ser un string.'),
    v.minLength(1, 'VITE_APP_DOMAIN no puede estar vacío.'),
  ),
  VITE_APP_NAME: v.optional(v.string(), 'SANA'),
  VITE_APP_VERSION: v.optional(v.string(), '0.0.0-dev'),
})

export type Env = v.InferOutput<typeof envSchema>

function parseEnv(): Env {
  const result = v.safeParse(envSchema, import.meta.env)

  if (!result.success) {
    const issues = result.issues
      .map((issue) => {
        const path = issue.path?.map((p) => p.key).join('.') ?? '(root)'
        return `  - ${path}: ${issue.message}`
      })
      .join('\n')

    const message = [
      '[env] Validación de variables de entorno falló.',
      'Issues:',
      issues,
      '',
      'Revisar .env contra .env.example y src/config/env.ts.',
    ].join('\n')

    throw new Error(message)
  }

  return result.output
}

export const env = parseEnv()
