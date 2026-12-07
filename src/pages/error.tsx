import { useEffect } from "react"
import { useRouteError } from "react-router"

/** Last resort, when a page breaks while rendering. */
export function ErrorPage() {
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-lg font-semibold">Algo deu errado ao abrir esta página.</h1>
      <a href="" className="text-sm font-semibold text-primary-ink underline-offset-4 hover:underline">
        Tentar de novo
      </a>
    </div>
  )
}
