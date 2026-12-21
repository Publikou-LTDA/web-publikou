import { describe, expect, it } from "vitest"
import { daysUntil, formatDeadline, formatFullDeadline } from "@/lib/dates"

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

describe("formatDeadline", () => {
  // 08:00 of January 7 in Brasília.
  const iso = "2027-01-07T11:00:00Z"

  it("always has the time, in Brasília", () => {
    expect(formatDeadline(iso, 0)).toBe("hoje às 08:00")
    expect(formatDeadline(iso, 1)).toBe("amanhã às 08:00")
    expect(formatDeadline(iso, 17)).toBe("07/01 às 08:00")
    expect(formatFullDeadline(iso)).toBe("quinta-feira, 07/01/2027, às 08:00")
  })
})
