/** Declaraciones de tipos de Vite (importación de assets, variables env, etc.). */
/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL del backend NestJS consumido por src/services/api.ts */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}