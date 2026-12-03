import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Reveal } from "@/components/motion/reveal"
import { FAQ } from "./content"

export function Faq() {
  return (
    <section id="duvidas" className="scroll-mt-20 border-t border-border bg-background">
      <div className="mx-auto max-w-3xl px-4 py-24">
        <Reveal className="text-center">
          <h2 className="font-heading text-[34px] font-semibold tracking-tight sm:text-5xl">Dúvidas</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <Accordion type="single" collapsible defaultValue="0" className="mt-10">
            {FAQ.map((item, i) => (
              <AccordionItem key={item.q} value={String(i)} className="border-border">
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  )
}
