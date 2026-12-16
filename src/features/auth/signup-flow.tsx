import { Link } from "react-router"
import { useActionState, useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeftIcon, ArrowRightIcon, LockIcon, MailIcon, PhoneIcon, UserIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, fieldMessageId } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { PasswordStrength } from "@/components/form/password-strength"
import { EASE_OUT } from "@/components/motion/reveal"
import { resendVerificationAction, signupAction, type ActionResult } from "./actions"
import { AuthHeading } from "./auth-shell"
import { CheckInbox } from "./check-inbox"
import { authMessage } from "./messages"
import { Stepper } from "./stepper"
import { useShake } from "./use-shake"
import { formatPhone } from "./validation"

const STEPS = ["Sua conta", "Confirmar e-mail"]

/** 400 error.email_already_in_use: point to sign-in and password reset with the same address. */
function EmailInUse({ email }: { email: string }) {
  const q = encodeURIComponent(email)
  return (
    <>
      Já existe uma conta com este e-mail.{" "}
      <Link to={`/entrar?email=${q}`} className="font-semibold underline underline-offset-4">
        Entrar com ele
      </Link>{" "}
      ou{" "}
      <Link to={`/esqueci-senha?email=${q}`} className="font-semibold underline underline-offset-4">
        redefinir a senha
      </Link>
      .
    </>
  )
}

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -48 }),
}

/** Account form (POST /public/user), then "check your inbox" with resend. */
export function SignupFlow() {
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "" })
  const [state, formAction, pending] = useActionState(signupAction, null)
  const [step, setStep] = useState<{ index: number; dir: number }>({ index: 0, dir: 1 })
  const [cleared, setCleared] = useState<Set<string>>(new Set())
  const shake = useShake(state && !state.ok ? state : null)

  useEffect(() => {
    setCleared(new Set())
    if (state?.ok) setStep({ index: 1, dir: 1 })
  }, [state])

  const error = state && !state.ok ? state : null
  const fieldError = (name: keyof NonNullable<Extract<ActionResult, { ok: false }>["fields"]>) => (cleared.has(name) ? undefined : error?.fields?.[name])
  const topError = error && error.code !== "validation" && !error.fields ? error.code : null

  function set(name: keyof typeof values, format?: (v: string) => string) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = format ? format(e.target.value) : e.target.value
      setValues((v) => ({ ...v, [name]: value }))
      setCleared((c) => new Set(c).add(name))
    }
  }

  const email = state?.ok ? (state.email ?? values.email) : values.email
  const emailInUse = error?.code === "error.email_already_in_use" && !cleared.has("email")
  const describe = (id: string, invalid?: string) => ({ "aria-invalid": !!invalid || undefined, "aria-describedby": invalid ? fieldMessageId(id) : undefined })

  return (
    <div className="space-y-7">
      <Stepper steps={STEPS} current={step.index} icons={[<UserIcon key="u" />, <MailIcon key="m" />]} />
      <AnimatePresence mode="wait" custom={step.dir} initial={false}>
        <motion.div key={step.index} custom={step.dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: EASE_OUT }}>
          {step.index === 0 ? (
            <div className="space-y-7">
              <AuthHeading align="left" title="Crie sua conta" description="É grátis e leva menos de um minuto." />
              <motion.form action={formAction} noValidate className="grid gap-5" key={shake.key} animate={shake.animate} transition={shake.transition}>
                <FormAlert show={!!topError} id={topError ?? undefined} title={authMessage(topError ?? undefined)} />
                {[
                  { id: "signup-name", name: "name" as const, label: "Nome completo", icon: <UserIcon />, type: "text", autoComplete: "name", placeholder: "Como está no seu documento" },
                  { id: "signup-email", name: "email" as const, label: "E-mail", icon: <MailIcon />, type: "email", autoComplete: "email", placeholder: "nome@empresa.com.br" },
                ].map((f, i) => (
                  <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06 }}>
                    <Field id={f.id} label={f.label} error={f.name === "email" && emailInUse ? <EmailInUse email={values.email} /> : fieldError(f.name)}>
                      <Input
                        id={f.id}
                        name={f.name}
                        type={f.type}
                        icon={f.icon}
                        autoComplete={f.autoComplete}
                        placeholder={f.placeholder}
                        value={values[f.name]}
                        onChange={set(f.name)}
                        maxLength={255}
                        autoFocus={i === 0}
                        {...describe(f.id, fieldError(f.name))}
                      />
                    </Field>
                  </motion.div>
                ))}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.17 }}>
                  <Field id="signup-phone" label="Telefone" optional error={fieldError("phone")}>
                    <Input
                      id="signup-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      icon={<PhoneIcon />}
                      autoComplete="tel-national"
                      placeholder="(11) 90000-0000"
                      value={values.phone}
                      onChange={set("phone", formatPhone)}
                      {...describe("signup-phone", fieldError("phone"))}
                    />
                  </Field>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.23 }}>
                  <Field id="signup-password" label="Senha" error={fieldError("password")}>
                    <Input
                      id="signup-password"
                      name="password"
                      type="password"
                      icon={<LockIcon />}
                      autoComplete="new-password"
                      value={values.password}
                      onChange={set("password")}
                      maxLength={72}
                      {...describe("signup-password", fieldError("password"))}
                    />
                    <PasswordStrength password={values.password} />
                  </Field>
                </motion.div>
                <Button type="submit" size="xl" loading={pending} className="mt-1 w-full">
                  Criar conta {!pending && <ArrowRightIcon />}
                </Button>
                <p className="text-center text-[13px] text-muted-foreground">
                  Ao criar a conta, você concorda com os{" "}
                  <Link to="/termos" target="_blank" className="font-semibold text-primary-ink underline-offset-4 hover:underline">
                    Termos de Uso
                  </Link>{" "}
                  e declara que leu a{" "}
                  <Link to="/privacidade" target="_blank" className="font-semibold text-primary-ink underline-offset-4 hover:underline">
                    Política de Privacidade
                  </Link>
                  .
                </p>
                <p className="text-center text-sm text-muted-foreground">
                  Já tem conta?{" "}
                  <Link to="/entrar" className="font-semibold text-primary-ink underline-offset-4 hover:underline">
                    Entrar
                  </Link>
                </p>
              </motion.form>
            </div>
          ) : (
            <CheckInbox
              title="Confirme seu e-mail"
              email={email}
              description="Abra o link para ativar a conta. Ele vale por 24 horas."
              onResend={() => resendVerificationAction(email)}
            >
              <Link to={`/entrar?email=${encodeURIComponent(email)}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
                Já confirmei, quero entrar
              </Link>
              <Button variant="ghost" size="sm" className="mx-auto" onClick={() => setStep({ index: 0, dir: -1 })}>
                <ArrowLeftIcon /> Usar outro e-mail
              </Button>
            </CheckInbox>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
