import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"
import { THEME_SCRIPT } from "@/lib/theme"
import { createApp } from "@server/app"

const template = async () => "<html><head><!--app-head--></head><body><!--app-html--><!--app-data--></body></html>"

describe("security headers", () => {
  it("keeps the pages out of other sites and only runs the scripts it wrote", async () => {
    const res = await createApp(template).request("/entrar")
    expect(res.headers.get("X-Frame-Options")).toBe("DENY")
    expect(res.headers.get("Strict-Transport-Security")).toContain("max-age=")
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff")

    const csp = res.headers.get("Content-Security-Policy") ?? ""
    expect(csp).toContain("frame-ancestors 'none'")
    expect(csp.match(/script-src [^;]*/)?.[0]).not.toContain("unsafe-inline")
    const inline = [...(await res.text()).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
    expect(inline).toContain(THEME_SCRIPT)
    for (const script of inline) expect(csp).toContain(`'sha256-${createHash("sha256").update(script).digest("base64")}'`)
  })

  it("also covers the API and has no policy for scripts in development", async () => {
    const app = createApp(template, { csp: false })
    expect((await app.request("/api/nada")).headers.get("X-Frame-Options")).toBe("DENY")
    expect((await app.request("/entrar")).headers.get("Content-Security-Policy")).toBeNull()
  })
})
