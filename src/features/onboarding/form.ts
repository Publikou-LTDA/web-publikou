import type { City, CompanySize, ItemType, Modality, PreferencesReq } from "@/types/api"

/** What the person picked, with the names needed to show it (the request only carries ids). */
export interface PreferencesForm {
  classes: Record<string, { name: string; type: ItemType; group?: string }>
  items: Record<string, { name: string; type: ItemType; className: string; group?: string }>
  keywords: string[]
  where: "company" | "states" | "cities"
  states: string[]
  cities: City[]
  material: boolean
  service: boolean
  meEppOnly: boolean
  valueMax: string
  minDays: string
  modalities: Modality[]
}

export const EMPTY_FORM: PreferencesForm = {
  classes: {},
  items: {},
  keywords: [],
  where: "company",
  states: [],
  cities: [],
  material: true,
  service: true,
  meEppOnly: false,
  valueMax: "",
  minDays: "0",
  modalities: [],
}

export const LIMITS = { classes: 200, items: 500, keywords: 50, keywordMin: 2, keywordMax: 60, locations: 100 }

/** The three modalities synced from the PNCP today (SYNC_MODALITIES in the backend). Bonus only, they do not exclude. */
export const SYNCED_MODALITIES: Modality[] = ["electronic_reverse_auction", "in_person_reverse_auction", "procurement_exemption"]

export const ME_EPP: CompanySize[] = ["mei", "me", "epp"]

export function pickedCount(form: PreferencesForm) {
  return Object.keys(form.classes).length + Object.keys(form.items).length + form.keywords.length
}

export function toRequest(form: PreferencesForm): PreferencesReq {
  const locations =
    form.where === "states"
      ? form.states.map((state_code) => ({ state_code, id_city: null }))
      : form.where === "cities"
        ? form.cities.map((c) => ({ state_code: c.state_code, id_city: c.id_city }))
        : []
  return {
    catalog_class_ids: Object.keys(form.classes),
    catalog_item_ids: Object.keys(form.items),
    keywords: form.keywords,
    locations,
    value_min: null,
    value_max: form.valueMax ? Number(form.valueMax) : null,
    min_days_to_close: Number(form.minDays) || null,
    material: form.material,
    service: form.service,
    company_size_exclusivity: form.meEppOnly ? ME_EPP : [],
    modality: form.modalities,
    dispute_mode: [],
    judgment_criterion: [],
    price_registration_system: null,
    has_normal_preference_margin: null,
    has_additional_preference_margin: null,
  }
}
