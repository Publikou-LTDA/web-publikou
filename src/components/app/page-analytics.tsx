import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react"
import { useLocation, useParams } from "react-router"

/** Addresses here may carry password tokens and e-mails: only the campaign parameters (utm_*) leave the browser. */
function withoutPrivateParams(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url, window.location.origin)
  for (const key of [...url.searchParams.keys()]) if (!key.startsWith("utm_")) url.searchParams.delete(key)
  url.hash = ""
  return { ...event, url: url.href }
}

/** Page views in Vercel Web Analytics, grouping the company pages as /empresas/[id]. */
export function PageAnalytics() {
  const { pathname } = useLocation()
  const { id } = useParams()
  const route = id ? pathname.split("/").map((part) => (part === encodeURIComponent(id) ? "[id]" : part)).join("/") : pathname
  return <Analytics route={route} path={pathname} beforeSend={withoutPrivateParams} />
}
