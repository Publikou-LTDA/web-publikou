import { StrictMode } from "react"
import { hydrateRoot } from "react-dom/client"
import { createBrowserRouter, createPath, matchRoutes, type RouteObject } from "react-router"
import { RouterProvider } from "react-router/dom"
import { setActionNavigate } from "@/lib/server-action"
import { routes } from "@/routes"

type LazyRoute = RouteObject & { lazy: () => Promise<Partial<RouteObject>> }
const isLazy = (route: RouteObject): route is LazyRoute => typeof route.lazy === "function"

// The server sent this page ready: its code must be here before React takes over the HTML.
await Promise.all(
  (matchRoutes(routes, window.location) ?? []).map(async ({ route }) => {
    if (isLazy(route)) Object.assign(route, await route.lazy(), { lazy: undefined })
  })
)

const router = createBrowserRouter(routes)
setActionNavigate((to) => router.navigate(to))

// After a deploy the files of the previous version are gone: open the next page from the server instead.
window.addEventListener("vite:preloadError", () => {
  const next = router.state.navigation.location
  if (next) window.location.assign(createPath(next))
})

hydrateRoot(
  document.getElementById("root")!,
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

/** Brings the code of the other pages while the browser is idle, so links open at once. The administration loads on demand. */
function preload(list: RouteObject[]) {
  for (const route of list) {
    if (isLazy(route) && !route.path?.startsWith("/admin")) void route.lazy().catch(() => {})
    if (route.children) preload(route.children)
  }
}
if (import.meta.env.PROD) window.addEventListener("load", () => setTimeout(() => preload(routes), 1000), { once: true })
