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
