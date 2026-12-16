/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_CONTACT_URL?: string
  readonly VITE_PROCUREMENT_URL?: string
  readonly VITE_LEGAL_NAME?: string
  readonly VITE_LEGAL_TAX_ID?: string
  readonly VITE_LEGAL_ADDRESS?: string
  readonly VITE_LEGAL_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
