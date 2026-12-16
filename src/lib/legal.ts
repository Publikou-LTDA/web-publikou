import { CONTACT_URL } from "./contact"

const value = (text: string | undefined) => text?.trim() || null

/** Who answers for the product, shown in the terms and in the privacy policy. Nothing is shown for what is not set. */
export const LEGAL = {
  name: value(import.meta.env.VITE_LEGAL_NAME),
  taxId: value(import.meta.env.VITE_LEGAL_TAX_ID),
  address: value(import.meta.env.VITE_LEGAL_ADDRESS),
  email: value(import.meta.env.VITE_LEGAL_EMAIL),
  contactUrl: CONTACT_URL,
}

/** Change it whenever the text of either page changes. */
export const LEGAL_UPDATED_AT = "16 de dezembro de 2026"
