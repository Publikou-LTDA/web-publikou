import type { Plan } from "@/types/api"
import { apiFetch } from "./api"

const FRESH_FOR = 60 * 60 * 1000
const RETRY_AFTER = 60 * 1000

let cached: { plans: Plan[]; staleAt: number } | null = null
let loading: Promise<Plan[]> | null = null

async function load() {
  try {
    const { data } = await apiFetch<{ data: Plan[] }>("/public/plan", { signal: AbortSignal.timeout(5000) })
    cached = { plans: data, staleAt: Date.now() + FRESH_FOR }
  } catch {
    cached = { plans: cached?.plans ?? [], staleAt: Date.now() + RETRY_AFTER }
  }
  return cached.plans
}

/**
 * GET /public/plan — active plans, cheapest first, `price = null` last. Kept for an hour and renewed in the
 * background, so the public pages never wait for the backend. Empty when the backend never answered.
 */
export async function getPublicPlans(): Promise<Plan[]> {
  if (cached && Date.now() < cached.staleAt) return cached.plans
  loading ??= load().finally(() => (loading = null))
  return cached?.plans ?? loading
}
