import { afterEach, describe, expect, it, vi } from "vitest"
import { serverAction, setActionNavigate } from "@/lib/server-action"

afterEach(() => setActionNavigate(async () => {}))

const answer = (body: unknown) => new Response(JSON.stringify(body))

describe("serverAction", () => {
  it("runs one call at a time, in order", async () => {
    const log: string[] = []
    vi.stubGlobal("fetch", async (url: string) => {
      log.push(`start ${url}`)
      await new Promise((r) => setTimeout(r, url.endsWith("slow") ? 20 : 0))
      log.push(`end ${url}`)
      return answer({ result: url })
    })
    await Promise.all([serverAction<() => Promise<unknown>>("a/slow")(), serverAction<() => Promise<unknown>>("a/fast")()])
    expect(log).toEqual(["start /api/actions/a/slow", "end /api/actions/a/slow", "start /api/actions/a/fast", "end /api/actions/a/fast"])
  })

  it("goes where the server sends it and survives a failed call before it", async () => {
    const to: string[] = []
    setActionNavigate(async (path) => void to.push(path))
    vi.stubGlobal("fetch", async (url: string) => (url.endsWith("broken") ? new Response("", { status: 500 }) : answer({ redirect: "/inicio" })))
    const broken = serverAction<() => Promise<unknown>>("a/broken")()
    const login = serverAction<() => Promise<unknown>>("a/login")()
    await expect(broken).rejects.toThrow("HTTP 500")
    await login
    expect(to).toEqual(["/inicio"])
  })
})
