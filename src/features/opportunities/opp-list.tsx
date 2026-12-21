import { memo, useDeferredValue, useMemo, type ReactNode, type Ref } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArchiveIcon, CalendarDaysIcon, ClockIcon } from "lucide-react"
import { cn } from "cn"
import { EASE_OUT } from "@/components/motion/reveal"
import { RollingNumber } from "@/components/motion/rolling-number"
import type { Opportunity } from "@/types/api"
import { OppCard } from "./opp-card"
import { daysOf } from "./utils"

export type OppActions = {
  open: (o: Opportunity) => void
  status: (o: Opportunity, status: "interested" | "discarded" | null) => void
  participate: (o: Opportunity) => void
}

/** Cards in the first paint; the others come right after, without holding the page. */
const FIRST_CARDS = 6

type CardProps = { o: Opportunity; busy: boolean; actions: OppActions }

const Card = memo(function Card({ o, busy, actions }: CardProps) {
  return (
    <OppCard
      o={o}
      busy={busy}
      onOpen={() => actions.open(o)}
      onInterested={() => actions.status(o, "interested")}
      onDiscard={() => actions.status(o, "discarded")}
      onUndo={() => actions.status(o, null)}
      onParticipate={() => actions.participate(o)}
    />
  )
})

type RowProps = CardProps & { /** Changes when a card enters or leaves the list. */ order: string; ref?: Ref<HTMLDivElement> }

/** Place of a card in the list. Apart from the card, so the others move without being drawn again. */
const Row = memo(function Row({ order, ref, ...card }: RowProps) {
  return (
    // The cards only slide when one enters or leaves: measuring all of them at each click made the clicks slow.
    <motion.div
      ref={ref}
      layout="position"
      layoutDependency={order}
      className="card-row"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
    >
      <Card {...card} />
    </motion.div>
  )
})

/**
 * The opportunities by deadline. There can be a hundred cards, so nothing here follows the state of the page: `actions` never
 * changes, only the card that was answered renders again, and the browser skips the cards off screen (`card-row`).
 */
export const OppList = memo(function OppList({ items, busy, actions }: { items: Opportunity[]; busy: string | null; actions: OppActions }) {
  // Inside "soon" the first to close comes first; the others keep the order of the backend (best score).
  const groups = useMemo<[string, string, ReactNode, string, Opportunity[]][]>(
    () => [
      ["soon", "Encerram em até 3 dias", <ClockIcon key="c" />, "bg-warning-soft text-warning", items.filter((o) => daysOf(o) >= 0 && daysOf(o) <= 3).sort((a, b) => Date.parse(a.proposal_closes_at) - Date.parse(b.proposal_closes_at))],
      ["later", "Com mais tempo para preparar", <CalendarDaysIcon key="d" />, "bg-primary-soft text-primary", items.filter((o) => daysOf(o) > 3)],
      ["closed", "Encerradas, canceladas ou suspensas", <ArchiveIcon key="a" />, "bg-muted text-muted-foreground", items.filter((o) => daysOf(o) < 0)],
    ],
    [items]
  )
  const limit = useDeferredValue(Infinity, FIRST_CARDS)
  const order = groups.map((g) => g[4].map((o) => o.id_opportunity_match).join()).join()
  return groups
    .filter((g) => g[4].length)
    .map(([key, title, icon, tone, group]) => (
      <section key={key}>
        <div className="mb-3 flex items-center gap-2.5 px-1">
          <span className={cn("grid size-7 place-items-center rounded-full [&_svg]:size-3.5", tone)}>{icon}</span>
          <h2 className="text-sm font-semibold">{title}</h2>
          <RollingNumber value={group.length} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground" />
          <span className="ml-1 h-px flex-1 bg-border" />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
          <AnimatePresence mode="popLayout" initial={false} presenceAffectsLayout={false}>
            {group.slice(0, limit).map((o) => (
              <Row key={o.id_opportunity_match} o={o} busy={busy === o.id_opportunity_match} actions={actions} order={order} />
            ))}
          </AnimatePresence>
        </div>
      </section>
    ))
})
