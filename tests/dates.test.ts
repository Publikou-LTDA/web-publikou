import { describe, expect, it } from "vitest"
import { daysUntil } from "@/lib/dates"

describe("daysUntil", () => {
  // 23:30 of December 10 in Brasília.
  const now = new Date("2026-12-11T02:30:00Z")

  it("counts calendar days in Brasília, not in UTC", () => {
    expect(daysUntil("2026-12-11T02:59:00Z", now)).toBe(0)
    expect(daysUntil("2026-12-11T12:00:00Z", now)).toBe(1)
    expect(daysUntil("2026-12-14T12:00:00Z", now)).toBe(4)
  })

  it("is negative as soon as the deadline passes", () => {
    expect(daysUntil("2026-12-11T02:00:00Z", now)).toBe(-1)
  })
})
