import { Hono } from "hono"
import { Redirect } from "../lib/redirect"
import * as account from "./account"
import * as admin from "./admin"
import * as auth from "./auth"
import * as onboarding from "./onboarding"
import * as opportunities from "./opportunities"

type Action = (...args: unknown[]) => Promise<unknown>

/** Every function exported by these modules can be called by the browser. */
const groups: Record<string, Record<string, unknown>> = { account, admin, auth, onboarding, opportunities }

/** POST /api/actions/:group/:name, the writes of the pages. Called by `serverAction()` (`src/lib/server-action.ts`). */
export const actions = new Hono()

// Only pages of this site may call them.
actions.use(async (c, next) => {
  const origin = c.req.header("origin")
  const host = c.req.header("x-forwarded-host")?.split(",")[0]?.trim() ?? c.req.header("host")
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== host)) return c.json({ code: "error.forbidden" }, 403)
  await next()
})

actions.post("/:group/:name", async (c) => {
  const { group, name } = c.req.param()
  const module = Object.hasOwn(groups, group) ? groups[group] : undefined
  const action = module && Object.hasOwn(module, name) ? module[name] : undefined
  if (typeof action !== "function") return c.json({ code: "error.not_found" }, 404)

  // Forms arrive as they are (the action receives the previous state, unused, and the form); other calls as a list of arguments.
  const isForm = c.req.header("content-type")?.startsWith("multipart/form-data")
  const args: unknown = isForm ? [null, await c.req.formData()] : await c.req.json().catch(() => null)
  if (!Array.isArray(args)) return c.json({ code: "error.validation" }, 400)
  try {
    return c.json({ result: await (action as Action)(...args) })
  } catch (error) {
    if (error instanceof Redirect) return c.json({ redirect: error.to })
    throw error
  }
})
