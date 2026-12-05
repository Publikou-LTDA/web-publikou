import type { City, CompanySize, DisputeMode, ItemType, JudgmentCriterion, Modality, PreferencesReq, PreferencesRes } from "@/types/api"

type TriState = "" | "true" | "false"

/** What the person picked, with the names needed to show it (the request only carries ids). */
export interface PreferencesForm {
  classes: Record<string, { name: string; type: ItemType; group?: string }>
  items: Record<string, { name: string; type: ItemType; className: string; group?: string }>
  keywords: string[]
  where: "company" | "states" | "cities"
  states: string[]
  /** A city saved earlier comes without its name (the API only returns id_city): `name` is empty then. */
  cities: City[]
  material: boolean
  service: boolean
  meEppOnly: boolean
  valueMin: string
  valueMax: string
  minDays: string
  modalities: Modality[]
  disputeModes: DisputeMode[]
  judgmentCriteria: JudgmentCriterion[]
  priceRegistration: TriState
  normalMargin: TriState
  additionalMargin: TriState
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
  valueMin: "",
  valueMax: "",
  minDays: "0",
  modalities: [],
  disputeModes: [],
  judgmentCriteria: [],
  priceRegistration: "",
  normalMargin: "",
  additionalMargin: "",
}

export const LIMITS = { classes: 200, items: 500, keywords: 50, keywordMin: 2, keywordMax: 60, locations: 100 }

/** The three modalities synced from the PNCP today (SYNC_MODALITIES in the backend). Bonus only, they do not exclude. */
export const SYNCED_MODALITIES: Modality[] = ["electronic_reverse_auction", "in_person_reverse_auction", "procurement_exemption"]

export const ME_EPP: CompanySize[] = ["mei", "me", "epp"]

export function pickedCount(form: PreferencesForm) {
  return Object.keys(form.classes).length + Object.keys(form.items).length + form.keywords.length
}

const tri = (v: TriState) => (v === "" ? null : v === "true")
const fromTri = (v: boolean | null): TriState => (v == null ? "" : v ? "true" : "false")
const num = (v: string) => (v.trim() === "" ? null : Number(v))

export function toRequest(form: PreferencesForm): PreferencesReq {
  // In "cities" mode the whole-state entries stay too, so a saved mix of states and cities survives an edit.
  const stateLocations = form.states.map((state_code) => ({ state_code, id_city: null }))
  const locations =
    form.where === "states" ? stateLocations : form.where === "cities" ? [...stateLocations, ...form.cities.map((c) => ({ state_code: c.state_code, id_city: c.id_city }))] : []
  return {
    catalog_class_ids: Object.keys(form.classes),
    catalog_item_ids: Object.keys(form.items),
    keywords: form.keywords,
    locations,
    value_min: num(form.valueMin),
    value_max: num(form.valueMax),
    min_days_to_close: Number(form.minDays) || null,
    material: form.material,
    service: form.service,
    company_size_exclusivity: form.meEppOnly ? ME_EPP : [],
    modality: form.modalities,
    dispute_mode: form.disputeModes,
    judgment_criterion: form.judgmentCriteria,
    price_registration_system: tri(form.priceRegistration),
    has_normal_preference_margin: tri(form.normalMargin),
    has_additional_preference_margin: tri(form.additionalMargin),
  }
}

/** Saved preferences (GET .../preferences) back into the form. Enum arrays may come as null. */
export function fromResponse(res: PreferencesRes): PreferencesForm {
  const p = res.preferences
  if (!p) return EMPTY_FORM
  const classNames = new Map((res.catalog_classes ?? []).map((c) => [c.id_catalog_class, c]))
  const classes: PreferencesForm["classes"] = {}
  for (const id of p.catalog_class_ids ?? []) {
    const c = classNames.get(id)
    classes[id] = { name: c?.name ?? "Categoria", type: c?.type ?? "material", group: c?.id_catalog_group }
  }
  const itemNames = new Map((res.catalog_items ?? []).map((i) => [i.id_catalog_item, i]))
  const items: PreferencesForm["items"] = {}
  for (const id of p.catalog_item_ids ?? []) {
    const i = itemNames.get(id)
    items[id] = { name: i?.name ?? "Item", type: i?.type ?? "material", className: classNames.get(i?.id_catalog_class ?? "")?.name ?? "" }
  }
  const locations = p.locations ?? []
  const states = locations.filter((l) => !l.id_city).map((l) => l.state_code)
  const cities = locations.filter((l) => l.id_city).map((l) => ({ id_city: l.id_city as string, city_code: "", name: "", state_code: l.state_code }))
  return {
    classes,
    items,
    keywords: p.keywords ?? [],
    where: cities.length ? "cities" : states.length ? "states" : "company",
    states,
    cities,
    material: p.material ?? true,
    service: p.service ?? true,
    meEppOnly: (p.company_size_exclusivity ?? []).length > 0,
    valueMin: p.value_min != null ? String(p.value_min) : "",
    valueMax: p.value_max != null ? String(p.value_max) : "",
    minDays: p.min_days_to_close != null ? String(p.min_days_to_close) : "0",
    modalities: p.modality ?? [],
    disputeModes: p.dispute_mode ?? [],
    judgmentCriteria: p.judgment_criterion ?? [],
    priceRegistration: fromTri(p.price_registration_system),
    normalMargin: fromTri(p.has_normal_preference_margin),
    additionalMargin: fromTri(p.has_additional_preference_margin),
  }
}
