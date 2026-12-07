import type { Plan } from "@/types/api"

const FRESH_FOR = 5 * 60 * 1000

let cached: { plans: Promise<Plan[]>; at: number } | null = null

async function fetchPlans(): Promise<Plan[]> {
  try {
    const res = await fetch("/api/public/plans", { headers: { Accept: "application/json" } })
    if (res.ok) return ((await res.json()) as { data: Plan[] }).data
  } catch {}
  cached = null
  return []
}

/** Active plans, when the browser moves to a page that shows them (on page loads they come with the HTML). */
export function getPlans() {
  if (!cached || Date.now() - cached.at > FRESH_FOR) cached = { plans: fetchPlans(), at: Date.now() }
  return cached.plans
}
