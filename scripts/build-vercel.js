import { rename, rm, writeFile } from "node:fs/promises"
import { build, loadEnv } from "vite"

/**
 * Writes .vercel/output, the format Vercel publishes as is (https://vercel.com/docs/build-output-api/v3):
 * the browser files in static/ and one function with the app server, which answers everything else.
 */
const output = ".vercel/output"
const fn = `${output}/functions/server.func`
const json = (path, value) => writeFile(path, JSON.stringify(value, null, 2))

const env = loadEnv("production", process.cwd())
if (!env.VITE_API_URL) console.warn("\nVITE_API_URL is not set: sign-in and the signed-in area will not work in this build.\n")
if (!env.VITE_LEGAL_NAME || !env.VITE_LEGAL_EMAIL) console.warn("\nVITE_LEGAL_NAME or VITE_LEGAL_EMAIL is not set: /termos and /privacidade will not say who answers for the product.\n")

await rm(output, { recursive: true, force: true })
await build({ build: { outDir: `${output}/static` } })
// The function has no node_modules: every dependency goes inside it.
await build({ ssr: { noExternal: true }, build: { ssr: "server/vercel.ts", outDir: fn } })

// index.html is the template the server fills, not a page. Left in static/, it would answer "/" empty.
await rename(`${output}/static/index.html`, `${fn}/index.html`)
await json(`${fn}/package.json`, { type: "module" })
await json(`${fn}/.vc-config.json`, { runtime: "nodejs22.x", handler: "vercel.js", launcherType: "Nodejs", shouldAddHelpers: false })
await json(`${output}/config.json`, {
  version: 3,
  routes: [
    { handle: "filesystem" },
    { src: "/.*", dest: "/server" },
    { handle: "hit" },
    // File names under /assets carry a content hash.
    { src: "/assets/.*", headers: { "Cache-Control": "public, max-age=31536000, immutable" }, continue: true },
    { src: "/.*", headers: { "X-Content-Type-Options": "nosniff" }, continue: true },
  ],
})
