import { NextResponse } from "next/server"
import { ApiError } from "@/lib/api"
import { backend } from "@/lib/backend"
import { clearSession, getAccessToken, getUserId } from "@/lib/session"
import type { GetUserPlanRes, User } from "@/types/api"

/** The signed-in person and their plan: GET /internal/user/:id and /internal/user/:id/plan. */
export async function GET() {
  const [token, id] = await Promise.all([getAccessToken(), getUserId()])
  if (!token || !id) return NextResponse.json({ code: "unauthorized" }, { status: 401 })
  try {
    const path = `/internal/user/${encodeURIComponent(id)}`
    const [{ user }, plan] = await Promise.all([backend<{ user: User }>(path, { token }), backend<GetUserPlanRes>(`${path}/plan`, { token })])
    return NextResponse.json({ user, ...plan })
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 502
    if (status === 401) await clearSession()
    return NextResponse.json({ code: error instanceof ApiError ? error.code : "network" }, { status })
  }
}
