import { describe, expect, it } from "vitest"
import { formatControlNumber, originUrl, procurementUrl } from "@/lib/procurement-url"

const pncp = (external_id_procurement: string) => procurementUrl({ external_id_procurement })
const origin = (origin_url: string | null) => originUrl({ origin_url })

describe("procurementUrl", () => {
  it("builds the PNCP link from the control number as the API sends it, without punctuation", () => {
    expect(pncp("0858422900012210000132023")).toBe("https://pncp.gov.br/app/editais/08584229000122/2023/13")
  })

  it("accepts the official punctuation", () => {
    expect(pncp("08584229000122-1-000013/2023")).toBe("https://pncp.gov.br/app/editais/08584229000122/2023/13")
  })

  it("accepts a CNPJ with letters and a longer sequence", () => {
    expect(pncp("12ABC34501DE35112345672026")).toBe("https://pncp.gov.br/app/editais/12ABC34501DE35/2026/1234567")
  })

  it("answers null for a number it does not recognize", () => {
    expect(pncp("")).toBeNull()
    expect(pncp("123")).toBeNull()
  })
})

describe("formatControlNumber", () => {
  it("adds the official punctuation and keeps what it does not recognize", () => {
    expect(formatControlNumber("0858422900012210000132023")).toBe("08584229000122-1-000013/2023")
    expect(formatControlNumber("08584229000122-1-000013/2023")).toBe("08584229000122-1-000013/2023")
    expect(formatControlNumber("abc")).toBe("abc")
  })
})

describe("originUrl", () => {
  it("keeps web addresses and completes the ones without a scheme", () => {
    expect(origin(" https://compras.exemplo.gov.br/123?a=1 ")).toBe("https://compras.exemplo.gov.br/123?a=1")
    expect(origin("www.exemplo.com.br/edital")).toBe("https://www.exemplo.com.br/edital")
    expect(origin("exemplo.com.br:8080/edital")).toBe("https://exemplo.com.br:8080/edital")
  })

  it("answers null without an address or with one that is not a web page", () => {
    expect(origin(null)).toBeNull()
    expect(origin("  ")).toBeNull()
    expect(origin("não informado")).toBeNull()
    expect(origin("javascript:alert(1)")).toBeNull()
    expect(origin("mailto:compras@exemplo.gov.br")).toBeNull()
  })
})
