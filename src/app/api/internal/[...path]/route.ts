import { NextResponse, type NextRequest } from "next/server"
import { API_URL } from "@/lib/api"
import { clearSession, getAccessToken } from "@/lib/session"

/**
 * Read-only bridge from the browser to `/internal/*` of publikou-backend-service, which has no CORS.
 * Adds the access token from the httpOnly cookie (renewing it when it expired). Writes go through server actions.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const token = await getAccessToken()
  if (!token) return NextResponse.json({ message: "Unauthorized", code: "unauthorized", status: 401, success: false }, { status: 401 })

  const url = `${API_URL}/internal/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`
  const forwarded = request.headers.get("x-forwarded-for")
  const res = await fetch(url, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}`, ...(forwarded ? { "X-Forwarded-For": forwarded } : {}) },
    cache: "no-store",
  })
  // A revoked session (logout elsewhere, password reset) cannot be renewed.
  if (res.status === 401) await clearSession()
  return new NextResponse(res.body, { status: res.status, headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" } })
}
