import { Hono } from "hono"
import { contextStorage } from "hono/context-storage"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { actions } from "@server/actions"
import { api } from "@server/api"

const jwt = (secondsLeft: number, id = "a") => `h.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsLeft, id })).toString("base64url")}.s`
const tokens = (token: string) => ({ token, refresh_token: "rt_2", expires_at: "", id_user: "usr_1", full_name: "Maria Silva" })

type Call = { path: string; method: string; token: string | null; ip: string | null; secret: string | null; body: unknown }
let calls: Call[]
let routes: Record<string, (call: Call) => Response | Promise<Response>>

const app = new Hono().use(contextStorage()).route("/api/actions", actions).route("/api", api)
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

beforeEach(() => {
  vi.stubEnv("API_PROXY_SECRET", "secret")
  calls = []
  routes = {}
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const headers = new Headers(init.headers)
    const call: Call = {
      path: url.replace("http://backend.test", ""),
      method: init.method ?? "GET",
      token: headers.get("Authorization"),
      ip: headers.get("X-Visitor-IP"),
      secret: headers.get("X-Proxy-Secret"),
      body: init.body ? JSON.parse(String(init.body)) : undefined,
    }
    calls.push(call)
    return (routes[`${call.method} ${call.path}`] ?? (() => json({ code: "error.not_found" }, 404)))(call)
  })
})

const cookies = (values: Record<string, string>) => Object.entries(values).map(([k, v]) => `${k}=${v}`).join("; ")
const get = (path: string, jar: Record<string, string>) => app.request(path, { headers: { cookie: cookies(jar), "x-forwarded-for": "203.0.113.7" } })
const act = (name: string, args: unknown[], jar: Record<string, string>, headers: Record<string, string> = {}) =>
  app.request(`/api/actions/${name}`, { method: "POST", body: JSON.stringify(args), headers: { "content-type": "application/json", cookie: cookies(jar), host: "publikou.test", "x-forwarded-for": "203.0.113.7", ...headers } })

describe("session", () => {
  it("uses the token of the cookie while it is valid and passes the visitor's address along", async () => {
    const token = jwt(600)
    routes["GET /internal/supplier"] = () => json({ data: [] })
    const res = await get("/api/internal/supplier", { pk_at: token, pk_rt: "rt_1" })
    expect(res.status).toBe(200)
    expect(calls).toEqual([expect.objectContaining({ path: "/internal/supplier", token: `Bearer ${token}`, ip: "203.0.113.7", secret: "secret" })])
  })

  it("passes only the address written by the proxy in front, and none without the secret", async () => {
    routes["GET /internal/supplier"] = () => json({ data: [] })
    const headers = { cookie: cookies({ pk_at: jwt(600), pk_rt: "rt_1" }), "x-forwarded-for": "198.51.100.1, 203.0.113.7" }
    await app.request("/api/internal/supplier", { headers })
    vi.stubEnv("API_PROXY_SECRET", "")
    await app.request("/api/internal/supplier", { headers })
    expect(calls.map((c) => [c.ip, c.secret])).toEqual([["203.0.113.7", "secret"], [null, null]])
  })

  it("renews an expired token once for simultaneous requests and saves the new pair", async () => {
    const fresh = jwt(900, "new")
    routes["POST /public/auth/refresh"] = async () => {
      await new Promise((r) => setTimeout(r, 10))
      return json(tokens(fresh))
    }
    routes["GET /internal/supplier"] = () => json({ data: [] })
    const jar = { pk_at: jwt(-5), pk_rt: "rt_1" }
    const answers = await Promise.all([get("/api/internal/supplier", jar), get("/api/internal/supplier", jar), get("/api/internal/supplier", jar)])
    expect(answers.map((r) => r.status)).toEqual([200, 200, 200])
    expect(calls.filter((c) => c.path === "/public/auth/refresh")).toEqual([expect.objectContaining({ body: { refresh_token: "rt_1" } })])
    for (const res of answers) {
      const set = res.headers.getSetCookie().join("\n")
      expect(set).toContain(`pk_at=${fresh}`)
      expect(set).toMatch(/pk_rt=rt_2;.*HttpOnly/)
    }
  })

  it("clears the cookies when the session can no longer be renewed", async () => {
    routes["POST /public/auth/refresh"] = () => json({ code: "error.invalid_refresh_token" }, 401)
    const res = await get("/api/internal/supplier", { pk_at: jwt(-5), pk_rt: "rt_1" })
    expect(res.status).toBe(401)
    expect(res.headers.getSetCookie().join("\n")).toMatch(/pk_rt=;.*Max-Age=0/)
  })

  it("keeps the session when the backend is down", async () => {
    routes["POST /public/auth/refresh"] = () => json({}, 503)
    const res = await get("/api/internal/supplier", { pk_at: jwt(-5), pk_rt: "rt_1" })
    expect(res.status).toBe(500)
    expect(res.headers.getSetCookie()).toEqual([])
  })
})

describe("actions", () => {
  const jar = { pk_at: jwt(600), pk_rt: "rt_1", pk_uid: "usr_1" }
  const result = async (res: Response) => ((await res.json()) as { result: unknown }).result

  it("refuses calls from other sites and names it does not know", async () => {
    expect((await act("account/updateProfileAction", [{}], jar, { origin: "https://exemplo.com" })).status).toBe(403)
    expect((await act("account/constructor", [], jar)).status).toBe(404)
    expect(calls).toEqual([])
  })

  it("updates the profile, removing an empty phone, and the name of the header", async () => {
    routes["PUT /internal/user/usr_1"] = () => json({ user: { full_name: "Ana Souza" } })
    const res = await act("account/updateProfileAction", [{ name: "  Ana   Souza ", phone: "" }], jar)
    expect(await result(res)).toEqual({ ok: true })
    expect(calls[0].body).toEqual({ full_name: "Ana Souza", phone: null })
    expect(res.headers.getSetCookie().join("\n")).toContain("pk_name=Ana")
  })

  it("does not send an invalid profile", async () => {
    expect(await result(await act("account/updateProfileAction", [{ name: "A", phone: "123" }], jar))).toMatchObject({ ok: false, code: "validation", fields: { name: expect.any(String), phone: expect.any(String) } })
    expect(calls).toEqual([])
  })

  it("points to the current password when the backend refuses it", async () => {
    routes["POST /internal/auth/password/change"] = () => json({ code: "error.invalid_current_password" }, 400)
    const res = await act("account/changePasswordAction", [{ current: "errada123", password: "novaSenha1", confirm: "novaSenha1" }], jar)
    expect(await result(res)).toMatchObject({ ok: false, fields: { current: expect.any(String) } })
    expect(calls[0].body).toEqual({ current_password: "errada123", new_password: "novaSenha1" })
  })

  it("answers the sign-up the same way whatever the backend knows about the e-mail", async () => {
    routes["POST /public/user"] = () => json({ success: true }, 201)
    const form = { name: "Maria Silva", email: "maria@exemplo.com", phone: "", password: "senhaForte1" }
    const body = new FormData()
    for (const [key, value] of Object.entries(form)) body.set(key, value)
    const data = await app.request("/api/actions/auth/signupAction", { method: "POST", body, headers: { host: "publikou.test", "x-forwarded-for": "203.0.113.7" } })
    expect(await result(data)).toEqual({ ok: true, email: "maria@exemplo.com" })
  })

  it("removes a company", async () => {
    routes["DELETE /internal/supplier/sup_1"] = () => json({ success: true })
    expect(await result(await act("onboarding/deleteSupplierAction", ["sup_1"], jar))).toMatchObject({ ok: true })
  })
})
