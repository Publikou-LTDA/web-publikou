import { cn } from "cn"

type LogoProps = {
  /** Height in pixels. */
  height?: number
  /** Only the "P" symbol, without the wordmark. */
  symbol?: boolean
  /** Force the version for dark backgrounds, regardless of theme. */
  inverted?: boolean
  className?: string
}

/* eslint-disable @next/next/no-img-element -- SVG logos, no optimization needed */
export function Logo({ height = 24, symbol = false, inverted = false, className }: LogoProps) {
  const style = { height }
  if (symbol) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <img src="/brand/publikou-simbolo.svg" alt="Publikou" style={style} className={cn(inverted ? "hidden" : "dark:hidden")} />
        <img src="/brand/publikou-simbolo-claro.svg" alt="Publikou" style={style} className={cn(inverted ? "block" : "hidden dark:block")} />
      </span>
    )
  }
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img src="/brand/publikou-logo-azul.svg" alt="Publikou" style={style} className={cn(inverted ? "hidden" : "dark:hidden")} />
      <img src="/brand/publikou-logo-azul-negativo.svg" alt="Publikou" style={style} className={cn(inverted ? "block" : "hidden dark:block")} />
    </span>
  )
}
