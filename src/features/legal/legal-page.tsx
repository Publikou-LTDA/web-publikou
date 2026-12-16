import type { ReactNode } from "react"
import { SiteFooter } from "@/features/landing/site-footer"
import { SiteHeader } from "@/features/landing/site-header"
import { formatTaxId } from "@/lib/format"
import { LEGAL, LEGAL_UPDATED_AT } from "@/lib/legal"

/** Long text page of the site (/termos and /privacidade). */
export function LegalPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div id="topo" className="min-h-dvh overflow-x-clip bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-32 pb-24">
        <h1 className="font-heading text-[34px] leading-tight font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Última atualização: {LEGAL_UPDATED_AT}</p>
        <div className="mt-8 leading-relaxed">{intro}</div>
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 space-y-3 leading-relaxed text-muted-foreground [&_a]:font-semibold [&_a]:text-primary-ink [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:space-y-2">
      <h2 className="font-heading text-xl font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  )
}

/** Name, CNPJ and address of the company responsible for the product, with what is configured. */
export function Responsible() {
  if (!LEGAL.name) return <>pelo Publikou</>
  return (
    <>
      por <strong>{LEGAL.name}</strong>
      {LEGAL.taxId && `, CNPJ ${formatTaxId(LEGAL.taxId)}`}
      {LEGAL.address && `, com endereço em ${LEGAL.address}`}
    </>
  )
}

/** "pelo e-mail …", "pelo nosso canal de contato" (link) or, with nothing configured, plain text. */
export function ContactChannel() {
  if (LEGAL.email)
    return (
      <>
        pelo e-mail <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
      </>
    )
  if (LEGAL.contactUrl)
    return (
      <>
        pelo nosso <a href={LEGAL.contactUrl}>canal de contato</a>
      </>
    )
  return <>pelo nosso canal de contato</>
}
