const AUTH_PAGES = ["/entrar", "/criar-conta"]
const APP_PAGES = /^\/(?:(?:inicio|conta|plano)$|(?:empresas|admin)(?:\/|$))/

/**
 * Signed-in people skip the sign-in and sign-up screens; the app area asks for a session first.
 * Answers where to go instead, or `null` to stay. Used by the server on page loads and by the router between pages.
 */
export function sessionRedirect(pathname: string, search: string, signedIn: boolean) {
  if (AUTH_PAGES.includes(pathname)) return signedIn ? "/inicio" : null
  if (!signedIn && APP_PAGES.test(pathname)) return `/entrar?${new URLSearchParams({ voltar: pathname + search })}`
  return null
}
