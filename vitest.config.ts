import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

export default defineConfig({
  resolve: { alias: { "@server": path("./server"), "@": path("./src") } },
  test: {
    include: ["tests/**/*.test.ts"],
    // Fixed, so a local .env never changes the result.
    env: { VITE_API_URL: "http://backend.test", VITE_PROCUREMENT_URL: "", TZ: "UTC" },
    unstubGlobals: true,
  },
})
