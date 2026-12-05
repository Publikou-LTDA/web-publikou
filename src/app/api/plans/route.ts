import { NextResponse } from "next/server"
import { apiFetch } from "@/lib/api"
import type { Plan } from "@/types/api"

/** GET /public/plan without cache, for the administration (the backend has no CORS). */
export async function GET() {
  try {
    const { data } = await apiFetch<{ data: Plan[] }>("/public/plan")
    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ code: "network" }, { status: 502 })
  }
}
