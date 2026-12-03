import { NextResponse, type NextRequest } from "next/server"

/** Who already has a session does not need the sign-in and sign-up screens. */
export function middleware(request: NextRequest) {
  if (request.cookies.has("pk_rt")) return NextResponse.redirect(new URL("/", request.url))
  return NextResponse.next()
}

export const config = { matcher: ["/entrar", "/criar-conta"] }
