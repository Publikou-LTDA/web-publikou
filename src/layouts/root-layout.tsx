import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { MotionConfig } from "motion/react"
import { Outlet, ScrollRestoration, useLocation, useMatches, type Location } from "react-router"
import { PageAnalytics } from "@/components/app/page-analytics"
import { pageMeta } from "@/lib/page-meta"

const useIsomorphicLayoutEffect = import.meta.env.SSR ? useEffect : useLayoutEffect

/** Anchors scroll smoothly (index.css), but a new page must open already at its place. Wraps <ScrollRestoration />. */
function ScrollBehavior({ value }: { value: "auto" | "" }) {
  const { pathname, search } = useLocation()
  useIsomorphicLayoutEffect(() => {
    document.documentElement.style.scrollBehavior = value
  }, [pathname, search, value])
  return null
}

/** Plain `#anchor` links create history entries without a key: they go to the anchor, never to a saved position. */
function scrollKey(location: Location) {
  return location.key === "default" && location.hash ? crypto.randomUUID() : location.key
}

/** Keeps the tags of the page in <head> up to date between pages and reads the new title to screen readers. */
function PageHead() {
  const { title, description, noindex } = pageMeta(useMatches())
  const { pathname } = useLocation()
  const [announced, setAnnounced] = useState("")
  const first = useRef(pathname)

  useEffect(() => {
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute("content", description)
    const robots = document.querySelector('meta[name="robots"]')
    if (!noindex) robots?.remove()
    else if (!robots) document.head.append(Object.assign(document.createElement("meta"), { name: "robots", content: "noindex" }))
  }, [title, description, noindex])

  useEffect(() => {
    if (first.current === pathname) return
    first.current = ""
    setAnnounced(title)
  }, [pathname, title])

  return (
    <p aria-live="assertive" role="alert" className="sr-only">
      {announced}
    </p>
  )
}

export function RootLayout() {
  // "user": with the system's reduce-motion setting on, Motion drops movement (transforms, layout) and keeps the fades.
  return (
    <MotionConfig reducedMotion="user">
      <Outlet />
      <PageHead />
      <PageAnalytics />
      <ScrollBehavior value="auto" />
      <ScrollRestoration getKey={scrollKey} />
      <ScrollBehavior value="" />
    </MotionConfig>
  )
}
