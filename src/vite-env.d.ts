/// <reference types="vite/client" />

/**
 * Tipado de variables de entorno expuestas al cliente Vite.
 *
 * Vite expone solo variables con prefijo VITE_* en import.meta.env.
 * Esta interface declara el contrato de lo que esperamos encontrar ahí.
 *
 * La validación runtime (presencia, formato) vive en src/config/env.ts
 * usando Valibot. Este archivo solo provee tipado para que TypeScript
 * detecte typos a nivel de keys antes de ejecutar.
 *
 * Ver:
 * - .env.example para documentación de cada variable.
 * - src/config/env.ts para la validación y el objeto consumible.
 * - ADR-0011 para la decisión de Valibot sobre Zod / manual.
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_APP_DOMAIN: string
  readonly VITE_APP_NAME?: string
  readonly VITE_APP_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
