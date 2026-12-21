import { Link, useNavigate } from "react-router"
import { useCallback, useEffect, useState, useTransition } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeftIcon, ArrowRightIcon, RocketIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FormAlert } from "@/components/form/form-alert"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { Logo } from "@/components/brand/logo"
import { EASE_OUT } from "@/components/motion/reveal"
import { AutoHeight } from "@/features/auth/auth-shell"
import { Stepper } from "@/features/auth/stepper"
import { HeaderAccount } from "@/features/landing/header-account"
import { invalidate } from "@/hooks/use-remote"
import { InternalError, internalGet } from "@/lib/internal"
import type { Paginated, Supplier } from "@/types/api"
import { savePreferencesAction } from "./actions"
import { clearDraft, readDraft, saveDraft } from "./draft"
import { EMPTY_FORM, pickedCount, toRequest, type PreferencesForm } from "./form"
import { onboardingMessage } from "./messages"
import { ProductsPicker } from "./products-picker"
import { Review } from "./review"
import { StepCompany } from "./step-company"
import { Welcome } from "./welcome"
import { WherePicker } from "./where-picker"

const STEPS = [
  { label: "Empresa", title: "Qual é a sua empresa?", text: "Digite o CNPJ. O resto a gente busca na Receita Federal.", width: 520 },
  { label: "O que vende", title: "O que a empresa vende?", text: "Escolha produtos, serviços ou os dois. Quanto mais específico, melhor a nota.", width: 1060 },
  { label: "Onde atende", title: "Onde e como você atende", text: "Isso tira da lista o que não serve para você.", width: 660 },
  { label: "Revisão", title: "Tudo certo?", text: "Confira e comece. Dá para mudar tudo depois.", width: 560 },
]

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 56 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -56 }),
}

function readFirstName() {
  const match = document.cookie.match(/(?:^|;\s*)pk_name=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ""
}

/**
 * First company: CNPJ (POST /internal/supplier) → what it sells and where (POST .../preferences).
 * A company registered earlier without preferences picks up from step 2.
 */
export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState({ index: 0, dir: 1 })
  const [supplier, setSupplier] = useState<Supplier | null>(null)
  const [form, setForm] = useState<PreferencesForm>(EMPTY_FORM)
  const [resuming, setResuming] = useState(true)
  const [saving, startSaving] = useTransition()
  const [saveError, setSaveError] = useState<string | null>(null)
  const [welcome, setWelcome] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const { data } = await internalGet<Paginated<Supplier>>("/supplier", { page: 1, page_size: 50 })
        for (const s of data) {
          const missing = await internalGet(`/supplier/${s.id_supplier}/preferences`).then(
            () => false,
            (e) => e instanceof InternalError && e.status === 404
          )
          if (missing && alive) {
            const draft = readDraft(s.id_supplier)
            setSupplier(s)
            if (draft) setForm(draft.form)
            setStep({ index: draft && pickedCount(draft.form) ? draft.step : 1, dir: 1 })
            break
          }
        }
      } catch {
        // Start from the CNPJ.
      } finally {
        if (alive) setResuming(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (supplier && !resuming) saveDraft(supplier.id_supplier, { form, step: step.index })
  }, [supplier, resuming, form, step.index])

  const update = useCallback((patch: Partial<PreferencesForm>) => setForm((f) => ({ ...f, ...patch })), [])
  const goTo = (index: number) => setStep((s) => ({ index, dir: index > s.index ? 1 : -1 }))
  const current = STEPS[step.index]

  function finish() {
    if (!supplier) return
    setSaveError(null)
    startSaving(async () => {
      let res = await savePreferencesAction(supplier.id_supplier, toRequest(form), "POST")
      if (!res.ok && res.code === "error.preferences_already_registered") res = await savePreferencesAction(supplier.id_supplier, toRequest(form), "PUT")
      if (res.ok) {
        clearDraft(supplier.id_supplier)
        setWelcome(readFirstName())
      }
      else if (res.code === "unauthorized") navigate(`/entrar?sessao=expirada&voltar=/empresas/nova`)
      else setSaveError(onboardingMessage(res.code))
    })
  }

  const done = useCallback(() => {
    invalidate("suppliers")
    invalidate("me")
    navigate(supplier ? `/empresas/${supplier.id_supplier}/oportunidades` : "/inicio")
  }, [navigate, supplier])

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-canvas">
      <Rings className="-top-56 -left-56 size-[680px]" width={1.5} />
      <Rings className="-right-48 -bottom-64 size-[620px]" fill="var(--primary-soft)" />
      <Floaters
        className="hidden lg:block"
        items={[
          { shape: "square", className: "left-[6%] top-[24%] size-12", motion: "spin", duration: 18 },
          { shape: "dots", className: "left-[4%] bottom-[14%] size-24", motion: "bob" },
          { shape: "plus", className: "right-[6%] bottom-[30%] size-6", tone: "mid", motion: "spin", duration: 12 },
          { shape: "squareFill", className: "right-[8%] top-[20%] size-9", tone: "sky", motion: "sway" },
        ]}
      />
      <header className="relative flex items-center justify-between px-4 py-4 sm:px-8">
        <Link to="/" aria-label="Publikou, página inicial" className="rounded-full focus-visible:ring-3 focus-visible:ring-ring/70 focus-visible:outline-none">
          <Logo height={24} />
        </Link>
        <HeaderAccount hideApp />
      </header>

      <div className="relative flex flex-1 items-start justify-center px-4 pt-4 pb-12 sm:items-center">
        <motion.main
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, maxWidth: current.width }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="w-full rounded-[30px] border border-border bg-background shadow-lg"
        >
          <AutoHeight>
            <div className="mb-7">
              <Stepper steps={STEPS.map((s) => s.label)} current={step.index} />
            </div>
            {resuming ? (
              <div className="space-y-4" aria-busy>
                <div className="mx-auto h-8 w-2/3 animate-pulse rounded-full bg-muted" />
                <div className="h-11 animate-pulse rounded-xl bg-muted" />
                <div className="h-12 animate-pulse rounded-full bg-muted" />
              </div>
            ) : (
              <AnimatePresence mode="wait" custom={step.dir} initial={false}>
                <motion.div key={step.index} custom={step.dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: EASE_OUT }} className="space-y-6">
                  <div className="space-y-1.5">
                    <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-[28px]">{current.title}</h1>
                    <p className="text-sm text-muted-foreground">{current.text}</p>
                  </div>

                  {step.index === 0 && <StepCompany supplier={supplier} onCreated={setSupplier} onNext={() => goTo(1)} />}

                  {step.index === 1 && (
                    <>
                      <ProductsPicker form={form} update={update} />
                      <div className="flex items-center justify-between gap-3">
                        <Button variant="ghost" onClick={() => goTo(0)}>
                          <ArrowLeftIcon /> Voltar
                        </Button>
                        {!pickedCount(form) && <span className="hidden text-[13px] text-muted-foreground sm:block">Escolha pelo menos um item, categoria ou palavra.</span>}
                        <Button onClick={() => goTo(2)} disabled={!pickedCount(form)}>
                          Continuar <ArrowRightIcon />
                        </Button>
                      </div>
                    </>
                  )}

                  {step.index === 2 && (
                    <>
                      <WherePicker form={form} update={update} />
                      <div className="flex justify-between gap-3">
                        <Button variant="ghost" onClick={() => goTo(1)}>
                          <ArrowLeftIcon /> Voltar
                        </Button>
                        <Button onClick={() => goTo(3)}>
                          Revisar <ArrowRightIcon />
                        </Button>
                      </div>
                    </>
                  )}

                  {step.index === 3 && supplier && (
                    <>
                      <Review supplier={supplier} form={form} goTo={goTo} />
                      <FormAlert show={!!saveError} id={saveError ?? undefined} title={saveError ?? ""} />
                      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                        <Button variant="ghost" onClick={() => goTo(2)}>
                          <ArrowLeftIcon /> Voltar
                        </Button>
                        <Button size="xl" onClick={finish} loading={saving}>
                          {saving ? "Salvando…" : "Concluir"} {!saving && <RocketIcon />}
                        </Button>
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </AutoHeight>
        </motion.main>
      </div>
      {welcome !== null && <Welcome name={welcome} onDone={done} />}
    </div>
  )
}
