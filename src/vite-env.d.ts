/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_CONTACT_URL?: string
  readonly VITE_PROCUREMENT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
