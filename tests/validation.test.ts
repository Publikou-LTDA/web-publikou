import { describe, expect, it } from "vitest"
import { checkName, checkNewPassword, checkPhone, formatPhone, phoneDigits, safeNext } from "@/features/auth/validation"

describe("safeNext", () => {
  it("keeps paths of this site", () => {
    expect(safeNext("/empresas/1?aba=interesse")).toBe("/empresas/1?aba=interesse")
  })

  it("refuses addresses that leave the site", () => {
    for (const next of ["https://exemplo.com", "//exemplo.com", "/\\exemplo.com", "javascript:alert(1)", "", null, undefined]) expect(safeNext(next)).toBe("/")
  })

  it("refuses what the browser would read as another site", () => {
    for (const next of ["/\t/exemplo.com", "/\n/exemplo.com", "/\t\\exemplo.com", "/..//exemplo.com", "/.//exemplo.com"]) expect(safeNext(next)).toBe("/")
  })
})

describe("checkName", () => {
  it("takes names of people", () => {
    for (const name of ["Maria Silva", "João D'Ávila", "Ana-Lúcia St. Clair", "José Jr."]) expect(checkName(name)).toBeUndefined()
  })

  it("refuses links and numbers, which would go in the e-mails", () => {
    for (const name of ["Acesse golpe.example", "https://golpe.example", "Ligue 11900000000", "<b>Maria</b>", "Al"]) expect(checkName(name)).toBeDefined()
  })
})

describe("phone", () => {
  it("formats while typing and sends only digits", () => {
    expect(formatPhone("11900000000")).toBe("(11) 90000-0000")
    expect(formatPhone("1130000000")).toBe("(11) 3000-0000")
    expect(phoneDigits("(11) 90000-0000")).toBe("11900000000")
  })

  it("is optional, but needs the area code", () => {
    expect(checkPhone("")).toBeUndefined()
    expect(checkPhone("11900000000")).toBeUndefined()
    expect(checkPhone("900000000")).toBeDefined()
  })
})

describe("checkNewPassword", () => {
  it("takes 8 to 72 characters", () => {
    expect(checkNewPassword("a".repeat(7))).toBeDefined()
    expect(checkNewPassword("a".repeat(8))).toBeUndefined()
    expect(checkNewPassword("a".repeat(72))).toBeUndefined()
    expect(checkNewPassword("a".repeat(73))).toBeDefined()
  })
})
