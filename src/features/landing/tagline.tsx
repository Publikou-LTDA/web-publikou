import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"

const LINES = ["Você não precisa ler o portal inteiro.", "A gente lê por você e mostra só o que combina com a sua empresa."]
const WORDS = LINES.flatMap((line, l) => line.split(" ").map((word, w) => ({ word, l, last: w === line.split(" ").length - 1 })))

/** One word: goes from a muted tone to full color as the reading line passes it. */
function Word({ word, progress, at, span }: { word: string; progress: MotionValue<number>; at: number; span: number }) {
  const opacity = useTransform(progress, [at, at + span], [0.3, 1])
  return <motion.span style={{ opacity }}>{word}</motion.span>
}

/** The product promise in large type; each word lights up in reading order while the section scrolls through the screen. */
export function Tagline() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] })
  const step = 1 / WORDS.length

  return (
    <section ref={ref} className="px-4 py-24 sm:py-32" aria-label="O que o Publikou faz">
      <p className="mx-auto max-w-[680px] text-center font-heading text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
        {/* Screen readers get the sentence once, not word by word. */}
        <span className="sr-only">{LINES.join(" ")}</span>
        <span aria-hidden>
          {WORDS.map(({ word, l, last }, i) => (
            <span key={i}>
              {reduced ? word : <Word word={word} progress={scrollYProgress} at={i * step} span={step * 1.5} />}
              {last && l === 0 ? <br /> : " "}
            </span>
          ))}
        </span>
      </p>
    </section>
  )
}
