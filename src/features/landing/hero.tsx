"use client"

import Link from "next/link"
import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { ArrowRightIcon, SparklesIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE_OUT, delay },
})

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
  const ringsY = useTransform(scrollYProgress, [0, 1], [0, -320])
  const blobY = useTransform(scrollYProgress, [0, 1], [0, 260])
  const dotY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 220])
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  return (
    <section ref={ref} className="relative overflow-hidden pt-36 pb-10 sm:pt-44">
      <motion.div style={{ y: ringsY }} className="absolute -top-24 -left-40 size-[620px] opacity-80 will-change-transform">
        <Rings className="inset-0 size-full" width={1.5} />
      </motion.div>
      <motion.div style={{ y: blobY }} className="absolute top-24 -right-28 size-[340px] rounded-full bg-primary-soft will-change-transform" aria-hidden />
      <motion.div style={{ y: dotY }} className="absolute top-28 right-[18%] size-20 rounded-full bg-sky-soft ring-1 ring-sky-line will-change-transform" aria-hidden />
      <Floaters
        className="hidden sm:block"
        items={[
          { shape: "square", className: "left-[9%] top-[44%] size-14", motion: "spin", duration: 22, y: blobY },
          { shape: "squareFill", className: "right-[10%] top-[62%] size-11", tone: "sky", motion: "sway", y: ringsY },
          { shape: "dots", className: "left-[4%] top-[68%] size-24", motion: "bob", y: dotY },
          { shape: "plus", className: "right-[28%] top-[20%] size-6", tone: "mid", motion: "spin", duration: 10 },
          { shape: "zigzag", className: "left-[26%] top-[16%] h-5 w-16", tone: "mid", motion: "drift" },
          { shape: "circleFill", className: "left-[17%] top-[28%] size-4", tone: "blue", motion: "pulse" },
          { shape: "square", className: "right-[6%] top-[30%] size-7", tone: "mid", motion: "spin", duration: 12 },
        ]}
      />
      <motion.div style={{ y: textY, opacity: textOpacity }} className="relative mx-auto max-w-4xl px-4 text-center will-change-[transform,opacity]">
        <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-[13px] font-medium text-primary-ink">
          <SparklesIcon className="size-3.5" />
          Busca automática todo dia no plano Pro
        </motion.span>
        <motion.h1 {...rise(0.06)} className="mt-7 font-heading text-[44px] leading-[1.02] font-bold tracking-tight sm:text-[64px] lg:text-[76px]">
          As compras do governo que <span className="text-primary">combinam com você</span>.
        </motion.h1>
        <motion.p {...rise(0.14)} className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          O Publikou lê o Portal Nacional de Contratações Públicas todo dia e mostra só o que serve para a sua empresa, com uma nota e o motivo.
        </motion.p>
        <motion.div {...rise(0.22)} className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="xl">
            <Link href="/criar-conta">
              Começar grátis <ArrowRightIcon />
            </Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <a href="#como-funciona">Como funciona</a>
          </Button>
        </motion.div>
        <motion.p {...rise(0.3)} className="mt-6 text-sm text-muted-foreground">
          Para MEI, ME e EPP · sem cartão de crédito
        </motion.p>
      </motion.div>
    </section>
  )
}
