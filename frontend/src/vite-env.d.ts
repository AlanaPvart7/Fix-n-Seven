/// <reference types="vite/client" />

// Variables de entorno expuestas al cliente (deben empezar con VITE_)
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
