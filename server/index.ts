import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { serve } from "@hono/node-server"
import { serveStatic } from "@hono/node-server/serve-static"
import { Hono } from "hono"
import { compress } from "hono/compress"
import { etag } from "hono/etag"
import { createApp } from "./app"
import { securityHeaders } from "./lib/security"

/** Production server: the files of `dist/client`, then the app (session, API and pages). */
const root = fileURLToPath(new URL("../client", import.meta.url))
const template = readFileSync(`${root}/index.html`, "utf8")

const server = new Hono()
server.use(compress())
server.use(securityHeaders())
// File names under /assets carry a content hash.
server.use("/assets/*", serveStatic({ root, onFound: (_path, c) => c.header("Cache-Control", "public, max-age=31536000, immutable") }))
const publicFile = serveStatic({ root, onFound: (_path, c) => c.header("Cache-Control", "public, max-age=0") })
const withEtag = etag()
server.use(async (c, next) => {
  // index.html is the template of the pages, not a page.
  if (!/\.\w+$/.test(c.req.path) || c.req.path === "/index.html") return next()
  return withEtag(c, async () => {
    const res = await publicFile(c, next)
    // For a file that does not exist it answers what next() did, which is not a response.
    if (res instanceof Response) c.res = res
  })
})
server.route("/", createApp(async () => template))

const port = Number(process.env.PORT) || 3000
serve({ fetch: server.fetch, port }, () => console.log(`Publikou em http://localhost:${port}`))
