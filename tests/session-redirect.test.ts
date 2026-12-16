import { describe, expect, it } from "vitest"
import { sessionRedirect } from "@/lib/session-redirect"

describe("sessionRedirect", () => {
  it("sends the app area to the login and remembers the page", () => {
    expect(sessionRedirect("/empresas/sup_1/oportunidades", "?aba=interesse", false)).toBe("/entrar?voltar=%2Fempresas%2Fsup_1%2Foportunidades%3Faba%3Dinteresse")
    expect(sessionRedirect("/admin", "", false)).toBe("/entrar?voltar=%2Fadmin")
    expect(sessionRedirect("/conta", "", false)).toBe("/entrar?voltar=%2Fconta")
  })

  it("keeps signed-in people out of the sign-in and sign-up screens", () => {
    expect(sessionRedirect("/entrar", "", true)).toBe("/inicio")
    expect(sessionRedirect("/criar-conta", "", true)).toBe("/inicio")
  })

  it("leaves public pages alone", () => {
    for (const path of ["/", "/termos", "/privacidade", "/esqueci-senha"]) {
      expect(sessionRedirect(path, "", false)).toBeNull()
      expect(sessionRedirect(path, "", true)).toBeNull()
    }
  })
})
