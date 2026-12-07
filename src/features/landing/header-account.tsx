import { Link, useLocation } from "react-router"
import { useEffect, useState, useTransition } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowRightIcon, LogOutIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { logoutAction } from "@/features/auth/actions"

/** First name from the readable session cookie; the tokens themselves stay httpOnly. */
function readName() {
  const match = document.cookie.match(/(?:^|;\s*)pk_name=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

/**
 * Right side of the landing header: "Entrar / Criar conta", or the person's name and "Sair" when signed in.
 * Read on the client so the landing stays a static page.
 */
export function HeaderAccount({ hideApp = false }: { hideApp?: boolean }) {
  const [name, setName] = useState<string | null | undefined>(undefined)
  const [pending, startTransition] = useTransition()
  // Again after each navigation: "Sair" ends on the landing, which may be the page already open.
  const { key } = useLocation()
  useEffect(() => setName(readName()), [key])

  return (
    <AnimatePresence mode="wait" initial={false}>
      {name ? (
        <motion.div key="in" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
          <span className="hidden items-center gap-2 text-sm sm:flex">
            <span className="grid size-8 place-items-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground" aria-hidden>
              {name.charAt(0).toUpperCase()}
            </span>
            Olá, <span className="font-semibold">{name}</span>
          </span>
          <Button variant="ghost" size="icon" aria-label="Sair" title="Sair" loading={pending} onClick={() => startTransition(() => logoutAction())}>
            {!pending && <LogOutIcon />}
          </Button>
          {!hideApp && (
            <Button asChild className="h-9 px-3.5 text-[13px] sm:h-10 sm:px-5 sm:text-sm">
              <Link to="/inicio" aria-label="Abrir o Publikou">
                Abrir<span className="hidden sm:inline"> o Publikou</span> <ArrowRightIcon />
              </Link>
            </Button>
          )}
        </motion.div>
      ) : (
        <motion.div key="out" initial={false} animate={{ opacity: name === undefined ? 0 : 1 }} className="flex items-center gap-1">
          <Button asChild variant="ghost" className="h-9 px-2.5 text-[13px] sm:h-10 sm:px-5 sm:text-sm">
            <Link to="/entrar">Entrar</Link>
          </Button>
          <Button asChild className="h-9 px-3 text-[13px] sm:h-10 sm:px-5 sm:text-sm">
            <Link to="/criar-conta">Criar conta</Link>
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
