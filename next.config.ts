import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // `radix-ui` is a barrel of every primitive; import only the ones in use.
    optimizePackageImports: ["radix-ui"],
  },
}

export default nextConfig
