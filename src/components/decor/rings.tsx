import { cn } from "cn"

type RingsProps = {
  className?: string
  /** Stroke color (CSS value). */
  color?: string
  /** Stroke width in pixels. */
  width?: number
  /** Optional fill for the innermost circle. */
  fill?: string
}

/** Concentric circles: the brand's background motif. Position and size come from `className`. */
export function Rings({ className, color = "var(--primary-line)", width = 1, fill }: RingsProps) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute aspect-square", className)}>
      {[1, 0.74, 0.48, 0.22].map((scale, i) => (
        <span
          key={scale}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: `${scale * 100}%`,
            height: `${scale * 100}%`,
            border: `${width}px solid ${color}`,
            background: i === 3 && fill ? fill : "transparent",
          }}
        />
      ))}
    </div>
  )
}
