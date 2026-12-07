import { readFileSync } from "node:fs"
import { getRequestListener } from "@hono/node-server"
import { createApp } from "./app"

/** The same app as a Vercel Function. Vercel serves the static files itself (scripts/build-vercel.js). */
const template = readFileSync(new URL("./index.html", import.meta.url), "utf8")

export default getRequestListener(createApp(async () => template).fetch)
