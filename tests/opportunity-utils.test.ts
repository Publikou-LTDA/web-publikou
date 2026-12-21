import { describe, expect, it } from "vitest"
import { closedLabel, daysOf, objectOf, reasonsOf, splitReasons, withStatus } from "@/features/opportunities/utils"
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

describe("splitReasons", () => {
  it("follows the format of the backend (parts joined with a semicolon)", () => {
    expect(splitReasons("Item do catálogo escolhido: CADEIRA ESCRITÓRIO; exclusivo para ME/EPP; na sua cidade")).toEqual([
      "Item do catálogo escolhido: Cadeira escritório",
      "Exclusivo para ME/EPP",
      "Na sua cidade",
    ])
  })

  it("keeps what the person typed as it is and ignores empty parts", () => {
    expect(splitReasons("Termo na descrição: papel a4, toner; ;no seu estado.")).toEqual(["Termo na descrição: papel a4, toner", "No seu estado"])
    expect(splitReasons("")).toEqual([])
  })

  it("does not repeat a reason shared by several items", () => {
    const items = [{ reason: "Categoria escolhida: MÓVEIS; no seu estado" }, { reason: "Termo na descrição: mesa; no seu estado" }]
    expect(reasonsOf({ items } as Opportunity)).toEqual(["Categoria escolhida: Móveis", "No seu estado", "Termo na descrição: mesa"])
  })
})

describe("objectOf", () => {
  const object = (procurement_object: string | null) => objectOf({ procurement_object, description: "resumo" } as Opportunity)

  it("takes out the name of the portal and nothing else", () => {
    expect(object("[Portal de Compras Públicas] - Aquisição de cadeiras")).toBe("Aquisição de cadeiras")
    expect(object("[LICITANET] - PAPEL A4 [LOTE 2]")).toBe("PAPEL A4 [LOTE 2]")
    expect(object("Aquisição de cadeiras")).toBe("Aquisição de cadeiras")
    expect(object("[LICITANET]")).toBe("[LICITANET]")
    expect(object(null)).toBe("resumo")
  })
})

describe("withStatus", () => {
  const make = (id: string, score: number, day: string) => ({ id_opportunity_match: id, score, proposal_closes_at: day, status: null }) as Opportunity
  const [a, b, c] = [make("a", 1.2, "2027-01-05"), make("b", 1, "2027-01-02"), make("c", 1, "2027-01-09")]
  const ids = (l: { items: Opportunity[] }) => l.items.map((o) => o.id_opportunity_match)

  it("takes it out and puts it back in the same place", () => {
    for (const o of [a, b, c]) {
      const without = withStatus({ items: [a, b, c], total: 3 }, o, "discarded", false)
      expect(without.total).toBe(2)
      expect(ids(without)).not.toContain(o.id_opportunity_match)
      const back = withStatus(without, o, null, true)
      expect(ids(back)).toEqual(["a", "b", "c"])
      expect(back.total).toBe(3)
    }
  })

  it("changes only the answer while it stays, and nothing when it was not there", () => {
    expect(withStatus({ items: [a, b], total: 2 }, a, "interested", true).items[0].status).toBe("interested")
    const list = { items: [a], total: 1 }
    expect(withStatus(list, b, "discarded", false)).toBe(list)
  })
})
