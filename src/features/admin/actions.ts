"use server"

import { call } from "@/lib/server-call"
import type { ClassificationRun, GetUserPlanRes, ImportResult, JobName, Plan, PlanInput, Sync, UserPlan } from "@/types/api"

const enc = encodeURIComponent

/** POST /internal/job/:job/run — 202, runs in the background. */
export async function runJobAction(job: JobName) {
  return call<{ job: JobName; started: boolean }>(`/internal/job/${enc(job)}/run`, { method: "POST" })
}

/** POST /internal/sync/:id/stop — stops at the end of the current page. */
export async function stopSyncAction(id: string) {
  return call<{ sync: Sync }>(`/internal/sync/${enc(id)}/stop`, { method: "POST" })
}

/** POST /internal/sync/:id/retry — resumes from the cursor (202). */
export async function retrySyncAction(id: string) {
  return call<{ sync: Sync }>(`/internal/sync/${enc(id)}/retry`, { method: "POST" })
}

export async function stopClassificationAction(id: string) {
  return call<{ classification_run: ClassificationRun }>(`/internal/classification/run/${enc(id)}/stop`, { method: "POST" })
}

export async function retryClassificationAction(id: string) {
  return call<{ classification_run: ClassificationRun }>(`/internal/classification/run/${enc(id)}/retry`, { method: "POST" })
}

/** POST /internal/classification/review — doing it again replaces the previous review. */
export async function reviewAction(input: { id_procurement_item: string; correct: boolean; id_catalog_class_expected?: string | null; note?: string | null }) {
  return call<{ review: unknown }>("/internal/classification/review", { method: "POST", json: input })
}

/** POST /internal/classification/import — up to 1000 rows; valid rows are written even when others fail (use dry_run first). */
export async function importClassificationAction(items: { id_procurement_item: string; catalog_item_code: number | null; catalog_class_code: number | null }[], dryRun: boolean) {
  return call<ImportResult>("/internal/classification/import", { method: "POST", json: { dry_run: dryRun, items } })
}

export async function createPlanAction(input: PlanInput) {
  return call<{ plan: Plan }>("/internal/plan", { method: "POST", json: input })
}

/** PUT replaces every field. */
export async function updatePlanAction(id: string, input: PlanInput) {
  return call<{ plan: Plan }>(`/internal/plan/${enc(id)}`, { method: "PUT", json: input })
}

/** Soft delete. */
export async function deletePlanAction(id: string) {
  return call<{ success: boolean }>(`/internal/plan/${enc(id)}`, { method: "DELETE" })
}

export async function getUserPlanAction(idUser: string) {
  return call<GetUserPlanRes>(`/internal/user/${enc(idUser)}/plan`)
}

/** Ends the active plan of the user and opens another. */
export async function setUserPlanAction(idUser: string, idPlan: string) {
  return call<{ user_plan: UserPlan }>(`/internal/user/${enc(idUser)}/plan`, { method: "PUT", json: { id_plan: idPlan } })
}
