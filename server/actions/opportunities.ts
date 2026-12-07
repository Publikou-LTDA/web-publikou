"use server"

import { call } from "@/lib/server-call"
import type { MatchResult, OpportunityMatch, OpportunityStatus } from "@/types/api"

/** POST /internal/supplier/:id/match — synchronous, may take a few seconds. */
export async function runMatchAction(idSupplier: string) {
  return call<{ result: MatchResult }>(`/internal/supplier/${encodeURIComponent(idSupplier)}/match`, { method: "POST" })
}

/** PATCH /internal/opportunity/:id — `null` undoes the answer. Answers the raw entity (no procurement, no items). */
export async function setOpportunityStatusAction(idOpportunity: string, status: Exclude<OpportunityStatus, "sent"> | null) {
  return call<{ opportunity: OpportunityMatch }>(`/internal/opportunity/${encodeURIComponent(idOpportunity)}`, { method: "PATCH", json: { status } })
}
