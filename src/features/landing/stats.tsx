import { Floaters } from "@/components/decor/floaters"
import { Reveal } from "@/components/motion/reveal"
import { STATS } from "./content"

export function Stats() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-subtle" aria-label="Números">
      <Floaters
        items={[
          { shape: "square", className: "left-[4%] top-6 size-8", motion: "spin", duration: 16 },
          { shape: "dots", className: "right-[3%] top-4 size-20", motion: "bob" },
          { shape: "plus", className: "left-[48%] bottom-4 size-4", tone: "mid", motion: "sway" },
        ]}
      />
      <div className="relative mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-14 text-center sm:grid-cols-3">
        {STATS.map((s, i) => (
          <Reveal key={s.value} delay={i * 0.08}>
            <p className="num font-heading text-5xl font-semibold tracking-tight text-primary">{s.value}</p>
            <p className="mt-2 text-muted-foreground">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
