import { describe, expect, it } from "vitest"
import { closedLabel, daysOf } from "@/features/opportunities/utils"
import type { Opportunity, ProcurementStatus } from "@/types/api"

const DAY = 86_400_000
const opportunity = (procurement_status: ProcurementStatus, days: number) =>
  ({ procurement_status, proposal_closes_at: new Date(Date.now() + days * DAY).toISOString() }) as Opportunity

describe("closedLabel", () => {
  it("is null only while the procurement takes proposals", () => {
    expect(closedLabel(opportunity("pending", 5))).toBeNull()
    expect(closedLabel(opportunity("pending", -1))).toBe("Encerrada")
    expect(closedLabel(opportunity("done", 5))).toBe("Encerrada")
    expect(closedLabel(opportunity("cancelled", 5))).toBe("Cancelada")
    expect(closedLabel(opportunity("suspended", 5))).toBe("Suspensa")
  })

  it("counts days only for the ones that take proposals", () => {
    expect(daysOf(opportunity("pending", 5))).toBe(5)
    expect(daysOf(opportunity("cancelled", 5))).toBe(-1)
  })
})
