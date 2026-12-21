import { EMPTY_FORM, type PreferencesForm } from "./form"

type Draft = { form: PreferencesForm; step: number }

const keyOf = (supplierId: string) => `publikou:cadastro:${supplierId}`

/** What was picked so far in the sign-up of a company. Lives in this tab only, so a reload does not lose it. */
export function readDraft(supplierId: string): Draft | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(keyOf(supplierId)) ?? "null") as Partial<Draft> | null
    if (!draft?.form) return null
    return { form: { ...EMPTY_FORM, ...draft.form }, step: Math.min(3, Math.max(1, Number(draft.step) || 1)) }
  } catch {
    return null
  }
}

export function saveDraft(supplierId: string, draft: Draft) {
  try {
    sessionStorage.setItem(keyOf(supplierId), JSON.stringify(draft))
  } catch {
    // Storage blocked or full: the sign-up works the same, only without the draft.
  }
}

export function clearDraft(supplierId: string) {
  try {
    sessionStorage.removeItem(keyOf(supplierId))
  } catch {
    // Nothing was saved.
  }
}
