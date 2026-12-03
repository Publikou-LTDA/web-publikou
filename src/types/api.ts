/** Shapes returned by publikou-backend-service. Kept in sync with docs/frontend/tipos-typescript.md. */

export type ISODate = string

export type PlanCode = "free" | "pro" | "premium"

export interface Plan {
  id_plan: string
  code: PlanCode
  name: string
  description: string | null
  /** Monthly price in BRL. `null` means "sob consulta". */
  price: number | null
  /** `null` means unlimited. */
  max_suppliers: number | null
  manual_match_per_week: number | null
  manual_match_per_month: number | null
  auto_match: boolean
  opportunity_alerts: boolean
  opportunity_export: boolean
  is_default: boolean
  created_at: ISODate
  updated_at: ISODate | null
  removed_at: ISODate | null
}

export type Modality =
  | "electronic_auction"
  | "competitive_dialogue"
  | "contest"
  | "electronic_competitive_bidding"
  | "in_person_competitive_bidding"
  | "electronic_reverse_auction"
  | "in_person_reverse_auction"
  | "procurement_exemption"
  | "sole_source_procurement"
  | "expression_of_interest"
  | "pre_qualification"
  | "accreditation"
  | "in_person_auction"

export type BenefitType =
  | "exclusive_participation_for_me_epp"
  | "subcontracting_me_epp"
  | "reserved_quota_for_me_epp"
  | "no_benefit"
  | "not_applicable"

/** POST /public/auth/login and /public/auth/refresh. */
export interface TokenRes {
  /** JWT access token, 15 min. */
  token: string
  /** Opaque, single-use refresh token. */
  refresh_token: string
  expires_at: ISODate
  id_user: string
  full_name: string
}

/** Endpoints that only acknowledge the request. */
export interface SuccessRes {
  success: boolean
}

/** Error body of publikou-backend-service. `code` is like `error.invalid_credentials` (429 is `too_many_requests`). */
export interface ApiErrorBody {
  message: string
  code?: string
  status: number
  success: false
}

/** Paginated list (`page_size` 1–50). */
export interface Paginated<T> {
  page: number
  page_size: number
  total: number
  data: T[]
}

export type CompanySize = "mei" | "me" | "epp"
export type ItemType = "material" | "service"

/** POST/GET /internal/supplier. The city comes only as `id_city` (no name in the API yet). */
export interface Supplier {
  id_supplier: string
  id_user: string
  id_city: string
  tax_id: string
  legal_name: string
  trade_name: string | null
  company_size: CompanySize
  created_at: ISODate
  updated_at: ISODate | null
  removed_at: ISODate | null
}

/** GET /internal/catalog/group?type= */
export interface CatalogGroup {
  id_catalog_group: string
  type: ItemType
  code: number
  name: string
}

/** GET /internal/catalog/group/:id/class */
export interface CatalogClass {
  id_catalog_class: string
  id_catalog_group: string
  type: ItemType
  code: number
  name: string
}

/** GET /internal/catalog/item — with the class and group names for breadcrumbs. */
export interface CatalogItemRow {
  id_catalog_item: string
  type: ItemType
  code: number
  name: string
  id_catalog_class: string
  class_name: string
  id_catalog_group: string
  group_name: string
}

/** GET /internal/city?q=&state= */
export interface City {
  id_city: string
  city_code: string
  name: string
  state_code: string
}

export interface LocationPreference {
  state_code: string
  /** `null` means the whole state. */
  id_city: string | null
}

/** Body of POST/PUT /internal/supplier/:id/preferences. Null or empty means "no filter". */
export interface PreferencesReq {
  catalog_class_ids: string[]
  catalog_item_ids: string[]
  keywords: string[]
  /** Empty means the state of the company. */
  locations: LocationPreference[]
  value_min: number | null
  value_max: number | null
  min_days_to_close: number | null
  material: boolean | null
  service: boolean | null
  company_size_exclusivity: CompanySize[]
  modality: Modality[]
  dispute_mode: string[]
  judgment_criterion: string[]
  price_registration_system: boolean | null
  has_normal_preference_margin: boolean | null
  has_additional_preference_margin: boolean | null
}
