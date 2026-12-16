import { describe, expect, it } from "vitest"
import { EMPTY_FORM, fromResponse, toRequest } from "@/features/onboarding/form"
import type { Preferences } from "@/types/api"

const saved = (locations: Preferences["locations"]) => fromResponse({ preferences: { locations } as Preferences, catalog_classes: null, catalog_items: null })

describe("preferences form", () => {
  it("shows the name of a saved city and sends back only its id", () => {
    const form = saved([
      { state_code: "SP", id_city: "cit_1", city_name: "Campinas" },
      { state_code: "RJ", id_city: null, city_name: null },
    ])
    expect(form.where).toBe("cities")
    expect(form.cities[0].name).toBe("Campinas")
    expect(toRequest(form).locations).toEqual([
      { state_code: "RJ", id_city: null },
      { state_code: "SP", id_city: "cit_1" },
    ])
  })

  it("sends no location when the state of the company is enough", () => {
    expect(toRequest(EMPTY_FORM).locations).toEqual([])
    expect(saved(null).where).toBe("company")
  })
})
