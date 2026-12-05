import { NextResponse, type NextRequest } from "next/server"

const AUTH_PAGES = ["/entrar", "/criar-conta"]

/**
 * Signed-in people skip the sign-in and sign-up screens; the app area asks for a session first.
 * Only checks that a session cookie exists: the backend decides whether it is still valid.
 */
export function middleware(request: NextRequest) {
  const signedIn = request.cookies.has("pk_rt")
  const { pathname, search } = request.nextUrl
  if (AUTH_PAGES.includes(pathname)) return signedIn ? NextResponse.redirect(new URL("/inicio", request.url)) : NextResponse.next()
  if (!signedIn) {
    const login = new URL("/entrar", request.url)
    login.searchParams.set("voltar", pathname + search)
    return NextResponse.redirect(login)
  }
  return NextResponse.next()
}

export const config = { matcher: ["/entrar", "/criar-conta", "/inicio", "/conta", "/plano", "/empresas", "/empresas/:path*", "/admin", "/admin/:path*"] }
