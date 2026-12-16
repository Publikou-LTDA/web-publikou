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

/** POST/GET /internal/supplier. The city comes only as `id_city`. */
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
  dispute_mode: DisputeMode[]
  judgment_criterion: JudgmentCriterion[]
  price_registration_system: boolean | null
  has_normal_preference_margin: boolean | null
  has_additional_preference_margin: boolean | null
}

// ---------- Account and plans ----------

export type UserType = "common" | "adm"

/** GET /internal/user/:id */
export interface User {
  id_user: string
  email: string
  full_name: string
  phone: string | null
  /** `null` means common. */
  type: UserType | null
  email_verified_at: ISODate | null
  phone_verified_at: ISODate | null
  last_login_at: ISODate | null
  created_at: ISODate
  updated_at: ISODate | null
  removed_at: ISODate | null
}

export interface UserPlan {
  id_user_plan: string
  id_user: string
  id_plan: string
  assigned_by: string | null
  started_at: ISODate
  ended_at: ISODate | null
}

/** GET /internal/user (administrators): everyone who has not been removed, with the plan in effect. */
export interface UserRow extends User {
  id_plan: string
  plan_code: PlanCode
  plan_name: string
  supplier_count: number
}

/** GET /internal/user/:id/plan */
export interface GetUserPlanRes {
  plan: Plan
  /** `null` means the default plan (FREE). */
  user_plan: UserPlan | null
  supplier_count: number
}

export type PlanInput = Omit<Plan, "id_plan" | "created_at" | "updated_at" | "removed_at">

// ---------- Preferences (read) ----------

export type DisputeMode = "open" | "closed" | "open_closed" | "procurement_exemption_with_dispute" | "not_applicable" | "closed_open"
export type JudgmentCriterion =
  | "lowest_price"
  | "highest_discount"
  | "best_technique_or_artistic_content"
  | "technique_and_price"
  | "highest_bid"
  | "highest_economic_return"
  | "not_applicable"
  | "best_technique"
  | "artistic_content"

export interface CatalogItem {
  id_catalog_item: string
  id_catalog_class: string
  type: ItemType
  code: number
  name: string
  active: boolean
}

/** Enum arrays may come as `null` when empty. */
export interface Preferences {
  id_supplier_preferences: string
  id_supplier: string
  value_min: number | null
  value_max: number | null
  min_days_to_close: number | null
  material: boolean | null
  service: boolean | null
  company_size_exclusivity: CompanySize[] | null
  modality: Modality[] | null
  dispute_mode: DisputeMode[] | null
  judgment_criterion: JudgmentCriterion[] | null
  price_registration_system: boolean | null
  has_normal_preference_margin: boolean | null
  has_additional_preference_margin: boolean | null
  catalog_class_ids: string[] | null
  catalog_item_ids: string[] | null
  keywords: string[] | null
  /** `city_name` is `null` for a whole state. */
  locations: (LocationPreference & { city_name: string | null })[] | null
}

/** GET /internal/supplier/:id/preferences (404 = none yet). */
export interface PreferencesRes {
  preferences: Preferences | null
  catalog_classes: CatalogClass[] | null
  catalog_items: CatalogItem[] | null
}

// ---------- Match and opportunities ----------

export type OpportunityStatus = "sent" | "interested" | "discarded"

export interface MatchResult {
  opportunities: number
  items: number
}

/** GET /internal/supplier/:id/match/usage → { usage } */
export interface MatchUsage {
  plan: Plan
  auto_match: boolean
  manual: {
    week_used: number
    /** `null` means unlimited. */
    week_limit: number | null
    month_used: number
    month_limit: number | null
    available: boolean
    next_at: ISODate | null
  }
  last_run_at: ISODate | null
}

/** Situation of the procurement: only `pending` ones still take proposals (until `proposal_closes_at`). */
export type ProcurementStatus = "pending" | "done" | "cancelled" | "suspended"
export type ProcurementItemStatus = "pending" | "done" | "cancelled"

export interface OpportunityItem {
  id_procurement_item: string
  status: ProcurementItemStatus
  description: string | null
  quantity: number | null
  unit_of_measurement: string | null
  /** `null` = confidential or not informed. */
  total_value: number | null
  benefit_type: BenefitType | null
  score: number
  /** Ready-made text in Portuguese. */
  reason: string
}

/** GET /internal/supplier/:id/opportunity and GET /internal/opportunity/:id */
export interface Opportunity {
  id_opportunity_match: string
  score: number
  description: string
  matched_item_count: number | null
  /** `null` means new; `sent`, announced by e-mail and not answered yet. */
  status: OpportunityStatus | null
  id_procurement: string
  procurement_status: ProcurementStatus
  /** Control number of the PNCP, without punctuation. */
  external_id_procurement: string
  procurement_object: string | null
  modality: Modality
  estimated_value: number | null
  origin_url: string | null
  proposal_closes_at: ISODate
  buyer_name: string
  buyer_unit_name: string
  city_name: string
  state_code: string
  items: OpportunityItem[]
}

/** PATCH /internal/opportunity/:id answers the raw entity, without procurement or items. */
export interface OpportunityMatch {
  id_opportunity_match: string
  id_supplier: string
  id_procurement: string
  score: number
  description: string
  matched_item_count: number | null
  status: OpportunityStatus | null
  notified_at: ISODate | null
  created_at: ISODate
}

// ---------- Administration ----------

export type RunStatus = "running" | "success" | "failed" | "stopped"
export type JobName = "nightly" | "sync-insert" | "sync-update" | "close-expired" | "purge-procurements" | "classify-pending" | "match-automatic"
export type ClassificationMethod = "code" | "name" | "short_name" | "similar" | "keyword" | "external"

export interface Sync {
  id_sync: string
  provider: "pncp"
  modality: Modality | null
  type: "insert" | "update" | null
  window_start: ISODate
  window_end: ISODate
  cursor: string | null
  status: RunStatus
  procurement_count: number | null
  started_at: ISODate
  finished_at: ISODate | null
}

export interface ClassificationRun {
  id_classification_run: string
  status: RunStatus
  cursor: string | null
  item_count: number
  classified_count: number
  started_at: ISODate
  finished_at: ISODate | null
}

export interface MethodStats {
  method: ClassificationMethod | "none"
  count: number
  share: number
  reviewed: number
  correct: number
  precision: number | null
}

export interface TypeStats {
  type: ItemType
  total: number
  covered: number
  reviewed: number
  correct: number
  precision: number | null
  methods: MethodStats[]
}

export interface ClassificationSample {
  id_procurement_item: string
  type: ItemType
  description: string | null
  classification_method: ClassificationMethod | null
  id_catalog_item: string | null
  catalog_item_name: string | null
  id_catalog_class: string | null
  catalog_class_name: string | null
  catalog_group_name: string | null
  /** Your review; `null` = not reviewed. */
  correct: boolean | null
}

export interface ExportItem {
  id_procurement_item: string
  type: ItemType
  description: string | null
  pncp_catalog_code: string | null
  classification_method: ClassificationMethod | null
  catalog_class_code: number | null
  catalog_class_name: string | null
  catalog_item_code: number | null
  catalog_item_name: string | null
  reviewed_wrong: boolean
  expected_class_code: number | null
  expected_class_name: string | null
}

export interface ImportResult {
  updated: number
  errors: { index: number; id_procurement_item: string; code: string; message: string }[]
}
