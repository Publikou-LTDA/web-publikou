import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { getRequestListener } from "@hono/node-server"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

/** Runs the app server (`server/app.ts`: session, API and page rendering) inside `vite dev`, as production does. */
function appServer(): Plugin {
  return {
    name: "publikou:app-server",
    apply: "serve",
    configureServer(vite) {
      return () => {
        vite.middlewares.use(async (req, res, next) => {
          try {
            const { createApp } = (await vite.ssrLoadModule("/server/app.ts")) as typeof import("./server/app")
            const app = createApp(async (url) => vite.transformIndexHtml(url, await readFile(path("./index.html"), "utf8")), { csp: false })
            await getRequestListener(app.fetch, { overrideGlobalObjects: false })(req, res)
          } catch (error) {
            vite.ssrFixStacktrace(error as Error)
            next(error)
          }
        })
      }
    },
  }
}

export default defineConfig(({ isSsrBuild }) => ({
  appType: "custom",
  plugins: [react(), tailwindcss(), appServer()],
  resolve: { alias: { "@server": path("./server"), "@": path("./src") } },
  server: { port: 3000 },
  build: { copyPublicDir: !isSsrBuild },
}))
