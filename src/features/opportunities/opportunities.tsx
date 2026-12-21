import { Link, useLocation, useNavigate, useSearchParams } from "react-router"
import { useCallback, useEffect, useRef, useState } from "react"
import { animate, AnimatePresence, motion, useInView, useScroll, useTransform } from "motion/react"
import { ArchiveIcon, CalendarDaysIcon, ClockIcon, HeartIcon, LoaderCircleIcon, RefreshCwIcon, SearchIcon, SparklesIcon, TargetIcon } from "lucide-react"
import { cn } from "cn"
import { Button, buttonVariants } from "@/components/ui/button"
import { Segmented } from "@/components/ui/segmented"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/components/ui/toaster"
import { Empty, IconDot, LoadError, Skeleton } from "@/components/app/page"
import { Floaters } from "@/components/decor/floaters"
import { Rings } from "@/components/decor/rings"
import { EASE_OUT } from "@/components/motion/reveal"
import { RollingNumber } from "@/components/motion/rolling-number"
import { CompatRing } from "@/components/opportunity/compat-ring"
import { initials, supplierName, useApp } from "@/features/app/app-provider"
import { usageKey, useUsage } from "@/features/app/usage-mini"
import { usePreferences } from "@/features/companies/data"
import { invalidate, useRemote } from "@/hooks/use-remote"
import { formatDayMonth, formatDeadline, relativeTime } from "@/lib/dates"
import { formatMoney } from "@/lib/format"
import { InternalError, internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { Opportunity, Paginated, Supplier } from "@/types/api"
import { runMatchAction, setOpportunityStatusAction } from "./actions"
import { OppCard } from "./opp-card"
import { OppDetail } from "./opp-detail"
import { closedLabel, daysOf, objectOf, percentOf, plural, tabQuery, withStatus, type Tab } from "./utils"
import { PAID_PLANS } from "@/lib/launch"
import { procurementUrl } from "@/lib/procurement-url"

/** The most the backend accepts per page. */
const PAGE_SIZE = 50
/** Pages loaded at once. The list is grouped by deadline and the backend sorts by score, so the first page alone could hide one that closes today. */
const FIRST_PAGES = 4

async function fetchList(id: string, tab: Tab, closed: boolean) {
  const get = (page: number) => internalGet<Paginated<Opportunity>>(`/supplier/${id}/opportunity`, { ...tabQuery(tab, closed), page, page_size: PAGE_SIZE })
  const first = await get(1)
  const pages = Math.min(FIRST_PAGES, Math.ceil(first.total / PAGE_SIZE))
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => get(i + 2)))
  return { items: [first, ...rest].flatMap((r) => r.data), total: first.total }
}

const TAB_PARAM: Record<Tab, string | null> = { all: null, interested: "interesse", discarded: "descartadas" }

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView || !ref.current) return
    const node = ref.current
    const controls = animate(0, to, { duration: 0.9, ease: EASE_OUT, onUpdate: (v) => (node.textContent = `${Math.round(v)}${suffix}`) })
    return () => controls.stop()
  }, [inView, to, suffix])
  return <span ref={ref}>{`${to}${suffix}`}</span>
}

function greeting() {
  const h = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()))
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"
}

/** Totals per tab (page_size=1), for the counters and the hero. */
function useCount(id: string | null, tab: Tab, closed: boolean) {
  return useRemote(id && `opps:${id}:count:${tab}:${closed}`, (signal) => internalGet<Paginated<Opportunity>>(`/supplier/${id}/opportunity`, { ...tabQuery(tab, closed), page: 1, page_size: 1 }, { signal }).then((r) => r.total))
}

/** /empresas/:id/oportunidades — GET .../opportunity, POST .../match, GET .../match/usage, PATCH /internal/opportunity/:id. */
export function Opportunities({ supplier }: { supplier: Supplier }) {
  const id = supplier.id_supplier
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const toast = useToast()
  const { me } = useApp()
  const tab: Tab = params.get("aba") === "interesse" ? "interested" : params.get("aba") === "descartadas" ? "discarded" : "all"
  const [closed, setClosed] = useState(false)

  const usage = useUsage(id)
  const prefs = usePreferences(id)
  const counts = { all: useCount(id, "all", closed), interested: useCount(id, "interested", closed), discarded: useCount(id, "discarded", closed) }

  const [list, setList] = useState<{ key: string; items: Opportunity[]; total: number } | null>(null)
  const [listError, setListError] = useState<unknown>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [reload, setReload] = useState(0)
  const listKey = `${tab}:${closed}:${reload}`

  useEffect(() => {
    let alive = true
    setListError(null)
    fetchList(id, tab, closed).then(
      (res) => alive && setList({ key: listKey, ...res }),
      (e) => alive && setListError(e)
    )
    return () => {
      alive = false
    }
  }, [id, tab, closed, listKey])

  const items = list?.key === listKey ? list.items : null
  // The numbers at the top are about everything that is open, whatever the tab on screen.
  const other = useRemote(tab === "all" ? null : `opps:${id}:count:open`, () => fetchList(id, "all", false))
  const open = (tab === "all" ? items : other.data?.items)?.filter((o) => daysOf(o) >= 0)

  async function loadMore() {
    if (!list) return
    setLoadingMore(true)
    try {
      const res = await internalGet<Paginated<Opportunity>>(`/supplier/${id}/opportunity`, { ...tabQuery(tab, closed), page: Math.floor(list.items.length / PAGE_SIZE) + 1, page_size: PAGE_SIZE })
      setList((l) => (l ? { ...l, items: [...l.items, ...res.data.filter((o) => !l.items.some((x) => x.id_opportunity_match === o.id_opportunity_match))], total: res.total } : l))
    } catch (e) {
      toast({ tone: "error", title: "Não conseguimos carregar mais", description: apiMessage(e instanceof InternalError ? e.code : "network") })
    } finally {
      setLoadingMore(false)
    }
  }

  const refreshAll = useCallback(() => {
    invalidate(`opps:${id}`)
    invalidate(usageKey(id))
    setReload((r) => r + 1)
  }, [id])

  // ----- detail -----
  const openId = params.get("abrir")
  const [detailFallback, setDetailFallback] = useState<Opportunity | null>(null)
  const detail = (openId && (items?.find((o) => o.id_opportunity_match === openId) ?? (detailFallback?.id_opportunity_match === openId ? detailFallback : null))) || null
  useEffect(() => {
    if (!openId || items?.some((o) => o.id_opportunity_match === openId) || detailFallback?.id_opportunity_match === openId) return
    internalGet<{ opportunity: Opportunity }>(`/opportunity/${openId}`).then(
      (r) => setDetailFallback(r.opportunity),
      () => toast({ tone: "error", title: "Oportunidade não encontrada" })
    )
  }, [openId, items, detailFallback, toast])

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString())
      if (value) next.set(key, value)
      else next.delete(key)
      navigate(`${pathname}${next.size ? `?${next}` : ""}`, { replace: true, preventScrollReset: true })
    },
    [params, pathname, navigate]
  )

  // ----- answers -----
  const [busy, setBusy] = useState<string | null>(null)
  // "Desfazer" may come after a change of tab: it acts on the list that is on screen then.
  const view = useRef({ tab, closed, openId })
  useEffect(() => {
    view.current = { tab, closed, openId }
  }, [tab, closed, openId])
  async function setStatus(o: Opportunity, status: "interested" | "discarded" | null, { quiet = false, notice }: { quiet?: boolean; notice?: { title: string; description: string } } = {}) {
    const previous = o.status
    const patch = (s: Opportunity["status"]) => {
      const now = view.current
      const fits = (now.tab === "all" ? s !== "discarded" : s === now.tab) && (now.closed || !closedLabel(o))
      setList((l) => {
        // The one open in the dialog stays in the list until it closes.
        const reading = o.id_opportunity_match === now.openId && !!l?.items.some((x) => x.id_opportunity_match === o.id_opportunity_match)
        return l && withStatus(l, o, s, fits || reading)
      })
      setDetailFallback((d) => (d?.id_opportunity_match === o.id_opportunity_match ? { ...d, status: s } : d))
    }
    patch(status)
    setBusy(o.id_opportunity_match)
    const res = await setOpportunityStatusAction(o.id_opportunity_match, status)
    setBusy(null)
    if (!res.ok) {
      patch(previous)
      toast({ tone: "error", title: "Não foi possível salvar a resposta", description: apiMessage(res.code) })
      return false
    }
    invalidate(`opps:${id}:count`)
    invalidate(`opps:${id}:top`)
    if (!quiet)
      toast({
        title: notice?.title ?? (status === "interested" ? 'Marcada como "Me interessa"' : status === "discarded" ? "Movida para Descartadas" : "Resposta desfeita"),
        description: notice?.description ?? objectOf(o),
        action: status ? { label: "Desfazer", run: () => void setStatus({ ...o, status }, previous === "sent" ? null : (previous as "interested" | "discarded" | null), { quiet: true }) } : undefined,
      })
    return true
  }

  async function participate(o: Opportunity) {
    const url = procurementUrl(o)
    if (!url) return
    // Open first (popup blockers), then record the interest.
    window.open(url, "_blank", "noopener,noreferrer")
    if (o.status !== "interested" && !closedLabel(o))
      await setStatus(o, "interested", {
        notice: { title: "Abrimos a compra no PNCP", description: `Marcamos como "Me interessa". As propostas encerram ${formatDeadline(o.proposal_closes_at, daysOf(o))}.` },
      })
  }

  // ----- match -----
  const [running, setRunning] = useState(false)
  const runMatch = useCallback(async () => {
    setRunning(true)
    const res = await runMatchAction(id)
    setRunning(false)
    if (res.ok) {
      toast({ title: "Busca concluída", description: `${plural(res.data.result.opportunities, "oportunidade", "oportunidades")} · ${plural(res.data.result.items, "item compatível", "itens compatíveis")}` })
      refreshAll()
    } else {
      const limited = res.code === "error.plan_match_weekly_limit" || res.code === "error.plan_match_monthly_limit"
      // Sem planos pagos à vista, o limite não aparece: só quando dá para buscar de novo.
      if (limited && !PAID_PLANS) {
        const next = usage.data?.manual.next_at
        toast({ title: "Você buscou há pouco", description: next ? `Dá para buscar de novo a partir de ${formatDayMonth(next)}.` : "Tente de novo em alguns dias." })
      } else toast({ tone: "error", title: "Não foi possível buscar", description: apiMessage(res.code) })
      if (limited) invalidate(usageKey(id))
    }
  }, [id, toast, refreshAll, usage.data])

  const autoRun = useRef(false)
  useEffect(() => {
    if (params.get("buscar") !== "1" || autoRun.current || !usage.data) return
    autoRun.current = true
    setParam("buscar", null)
    if (usage.data.manual.available) void runMatch()
  }, [params, usage.data, runMatch, setParam])

  const u = usage.data
  const noPrefs = prefs.data === null
  const exhausted = !!u && !u.auto_match && !u.manual.available
  // Planos pagos ainda não lançados: o botão fica ativo e o aviso de limite não aparece.
  const blocked = PAID_PLANS && exhausted
  const totalAll = counts.all.data ?? 0
  const interestedCount = counts.interested.data ?? 0
  const discardedCount = counts.discarded.data ?? 0
  const answered = interestedCount + discardedCount
  const universe = totalAll + discardedCount
  const fresh = Math.max(0, totalAll - interestedCount)
  const best = open?.[0]
  const soon = open?.filter((o) => daysOf(o) <= 3).length ?? 0
  // An interest whose deadline passed leaves the list; without a word, it would look lost.
  const interestedEver = useCount(tab === "interested" && !closed ? id : null, "interested", true)
  const hiddenClosed = tab === "interested" && !closed && counts.interested.data !== undefined ? Math.max(0, (interestedEver.data ?? 0) - counts.interested.data) : 0

  const hero = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] })
  const ringsY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const dotsY = useTransform(scrollYProgress, [0, 1], [0, 50])
  const firstName = me?.user.full_name.split(/\s+/)[0] ?? ""

  // Inside "soon" the first to close comes first; the others keep the order of the backend (best score).
  const groups: [string, string, React.ReactNode, string, Opportunity[]][] = items
    ? [
        ["soon", "Encerram em até 3 dias", <ClockIcon key="c" />, "bg-warning-soft text-warning", items.filter((o) => daysOf(o) >= 0 && daysOf(o) <= 3).sort((a, b) => Date.parse(a.proposal_closes_at) - Date.parse(b.proposal_closes_at))],
        ["later", "Com mais tempo para preparar", <CalendarDaysIcon key="d" />, "bg-primary-soft text-primary", items.filter((o) => daysOf(o) > 3)],
        ["closed", "Encerradas, canceladas ou suspensas", <ArchiveIcon key="a" />, "bg-muted text-muted-foreground", items.filter((o) => daysOf(o) < 0)],
      ]
    : []

  return (
    <div className="space-y-6">
      <section ref={hero} className="relative overflow-hidden rounded-[30px] bg-primary px-5 py-6 text-primary-foreground sm:px-9 sm:py-9">
        <motion.div style={{ y: ringsY }} className="absolute -top-48 -right-32 size-[520px]">
          <Rings className="inset-0 size-full" color="rgba(255,255,255,.14)" width={1.5} />
        </motion.div>
        <Floaters
          items={[
            { shape: "square", className: "left-[44%] top-6 size-9", tone: "white", motion: "spin", duration: 16, y: dotsY },
            { shape: "dots", className: "right-[30%] bottom-16 size-20", tone: "white", motion: "bob", y: ringsY },
            { shape: "plus", className: "left-[56%] bottom-24 size-5", tone: "white", motion: "spin", duration: 10 },
            { shape: "squareFill", className: "right-[4%] bottom-24 size-8", tone: "whiteFill", motion: "sway" },
          ]}
        />
        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pr-3 pl-1 text-xs font-semibold">
              <span className="grid size-6 place-items-center rounded-full bg-white text-[10px] text-[#005c9c]">{initials(supplierName(supplier))}</span>
              {supplierName(supplier)}
            </span>
            <h1 className="mt-4 font-heading text-[30px] leading-[1.1] font-semibold tracking-tight sm:text-[42px]">
              {greeting()}
              {firstName ? `, ${firstName}` : ""}.
              <br />
              <span className="text-primary-foreground/80">{counts.all.data === undefined ? "Carregando…" : fresh ? `${plural(fresh, "compra combina", "compras combinam")} com você.` : totalAll ? "Tudo respondido por aqui." : "Ainda sem compras na lista."}</span>
            </h1>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              {(
                [
                  [<TargetIcon key="t" />, "Melhor nota", best ? percentOf(best) : 0, "%"],
                  [<ClockIcon key="c" />, "Encerram em 3 dias", soon, ""],
                  [<HeartIcon key="h" />, "Me interessa", interestedCount, ""],
                ] as const
              ).map(([icon, label, value, suffix], k) => (
                <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + k * 0.07, duration: 0.4, ease: EASE_OUT }} className="flex min-w-0 items-center gap-3 rounded-2xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15 sm:px-4">
                  <span className="hidden size-8 place-items-center rounded-full bg-white/15 sm:grid [&_svg]:size-4">{icon}</span>
                  <div className="min-w-0">
                    <p className="font-heading text-xl leading-none font-semibold">
                      <CountUp to={value} suffix={suffix} />
                    </p>
                    <p className="mt-0.5 text-[11px] text-primary-foreground/80">{label}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          {best && (
            <motion.button
              type="button"
              onClick={() => setParam("abrir", best.id_opportunity_match)}
              initial={{ opacity: 0, y: 20, rotate: 3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              whileHover={{ y: -4, rotate: -1 }}
              transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.2 }}
              className="relative hidden rounded-[24px] bg-white p-4 text-left text-[#0b1220] shadow-lg lg:block"
            >
              <span className="absolute -top-3 left-4 rounded-full bg-[#38b4f5] px-3 py-1 text-[11px] font-bold text-[#02233a] shadow-sm">Melhor do dia</span>
              <span className="mt-2 flex items-center gap-3">
                <CompatRing percent={percentOf(best)} size={52} />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-sm leading-snug font-semibold">{objectOf(best)}</span>
                  <span className="mt-0.5 block truncate text-xs text-[#5b6678]">{best.buyer_name}</span>
                </span>
              </span>
              <span className="mt-3 flex items-center justify-between rounded-2xl bg-[#f4f5f7] px-3 py-2 text-xs">
                <span className="num font-semibold">{formatMoney(best.estimated_value)}</span>
                <span className="font-semibold text-[#005c9c]">Ver agora →</span>
              </span>
            </motion.button>
          )}
        </div>
        <div className="relative mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[18px] bg-white/10 p-2.5 pl-4 ring-1 ring-white/15">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            {!u ? (
              <span className="text-primary-foreground/80">Carregando o uso…</span>
            ) : u.auto_match ? (
              <>
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#4ade80] opacity-60" />
                  <span className="relative size-2 rounded-full bg-[#4ade80]" />
                </span>
                <span>
                  <span className="font-semibold">Busca automática</span>
                  <span className="text-primary-foreground/80"> · {u.last_run_at ? `atualizada ${relativeTime(u.last_run_at)}` : "roda todo dia"}</span>
                </span>
              </>
            ) : (
              <>
                <SearchIcon className="size-4" />
                <span>
                  <span className="font-semibold">{PAID_PLANS ? "Busca manual" : "Busca"}</span>
                  <span className="text-primary-foreground/80">
                    {PAID_PLANS && u.manual.week_limit != null ? ` · ${u.manual.week_used} de ${u.manual.week_limit} nesta semana` : ""}
                    {PAID_PLANS && u.manual.month_limit != null ? ` · ${u.manual.month_used} de ${u.manual.month_limit} no mês` : ""}
                    {u.last_run_at ? ` · última ${relativeTime(u.last_run_at)}` : ""}
                  </span>
                </span>
              </>
            )}
          </span>
          {universe > 0 && (
            <div className="flex min-w-[160px] flex-1 items-center gap-2.5 text-xs text-primary-foreground/80">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary-foreground/15">
                <motion.span className="block h-full origin-left rounded-full bg-primary-foreground" initial={{ scaleX: 0 }} animate={{ scaleX: answered / universe }} transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.3 }} />
              </span>
              Você respondeu {answered} de {universe}
            </div>
          )}
          <button
            type="button"
            disabled={blocked || noPrefs || running || !u}
            onClick={runMatch}
            className="press ml-auto inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#005c9c] disabled:opacity-60"
          >
            {running ? <LoaderCircleIcon className="size-4 animate-spin" /> : <RefreshCwIcon className="size-4" />}
            {running ? "Buscando…" : "Buscar agora"}
          </button>
        </div>
      </section>

      {blocked && u && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-4 rounded-[20px] border border-primary-line px-5 py-3.5">
          <IconDot icon={<ClockIcon />} />
          <div className="min-w-[200px] flex-1 text-sm">
            <p className="font-semibold">Você usou a busca {u.manual.week_limit != null && u.manual.week_used >= u.manual.week_limit ? "desta semana" : "deste mês"}</p>
            <p className="text-muted-foreground">
              {u.manual.next_at ? `Volta ${formatDayMonth(u.manual.next_at)}. ` : ""}Nos planos pagos, a busca roda sozinha todo dia.
            </p>
          </div>
          <Link to="/plano" className={buttonVariants({ size: "sm" })}>
            <SparklesIcon /> Conhecer o Pro
          </Link>
        </motion.div>
      )}

      {noPrefs ? (
        <Empty
          illustration="building"
          title="Conte o que a empresa vende"
          action={
            <Link to={`/empresas/${id}?editar=1`} className={buttonVariants()}>
              Dizer o que vende
            </Link>
          }
        >
          Sem isso não dá para calcular a compatibilidade das compras.
        </Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="max-w-full overflow-x-auto">
              <Segmented
                label="Filtro"
                value={tab}
                onChange={(t) => setParam("aba", TAB_PARAM[t])}
                options={(
                  [
                    ["all", "Todas"],
                    ["interested", "Me interessa"],
                    ["discarded", "Descartadas"],
                  ] as const
                ).map(([value, label]) => ({ value, label, count: counts[value].data }))}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <Switch checked={closed} onCheckedChange={setClosed} aria-label="Incluir encerradas" />
              Incluir encerradas
            </label>
          </div>

          {hiddenClosed > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] border border-border bg-subtle px-5 py-3 text-sm">
              <ArchiveIcon className="size-4 shrink-0 text-muted-foreground" />
              <p className="min-w-0 flex-1">
                {hiddenClosed === 1 ? "1 compra que interessava já encerrou." : `${hiddenClosed} compras que interessavam já encerraram.`}
              </p>
              <Button size="sm" variant="outline" onClick={() => setClosed(true)}>
                Mostrar
              </Button>
            </div>
          )}

          {listError ? (
            <LoadError error={listError} onRetry={() => setReload((r) => r + 1)} />
          ) : !items ? (
            <div className="grid gap-3">
              <Skeleton className="h-52" />
              <Skeleton className="h-52" />
            </div>
          ) : items.length === 0 ? (
            tab !== "all" ? (
              <Empty
                illustration="target"
                title={tab === "interested" ? "Nenhuma marcada ainda" : "Nada descartado"}
                action={
                  <Button variant="outline" onClick={() => setParam("aba", null)}>
                    Ver todas
                  </Button>
                }
              >
                {tab === "interested" ? 'Use "Me interessa" nas compras que quer disputar.' : "O que você descartar fica aqui."}
              </Empty>
            ) : u && !u.last_run_at ? (
              <Empty
                title="Pronto para buscar"
                action={
                  <Button onClick={runMatch} loading={running} disabled={blocked}>
                    {!running && <SearchIcon />} Buscar oportunidades
                  </Button>
                }
              >
                O que a empresa vende está salvo. Rode a primeira busca.
              </Empty>
            ) : (
              <Empty
                illustration="target"
                title="Nada por enquanto"
                action={
                  <Link to={`/empresas/${id}?editar=1`} className={buttonVariants({ variant: "outline" })}>
                    Ampliar o que vende
                  </Link>
                }
              >
                A última busca não achou compras abertas. Mais itens, categorias, palavras ou locais aumentam as chances.
              </Empty>
            )
          ) : (
            <div className="space-y-8">
              {running && <Skeleton className="h-36 rounded-[24px]" />}
              {groups
                .filter((g) => g[4].length)
                .map(([key, title, icon, tone, group]) => (
                  <section key={key}>
                    <motion.div initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-3 flex items-center gap-2.5 px-1">
                      <span className={cn("grid size-7 place-items-center rounded-full [&_svg]:size-3.5", tone)}>{icon}</span>
                      <h2 className="text-sm font-semibold">{title}</h2>
                      <RollingNumber value={group.length} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground" />
                      <span className="ml-1 h-px flex-1 bg-border" />
                    </motion.div>
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {group.map((o, k) => (
                          <motion.div
                            key={o.id_opportunity_match}
                            layout
                            initial={{ opacity: 0, y: 22 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                            transition={{ duration: 0.42, ease: EASE_OUT, delay: Math.min(k, 5) * 0.05, layout: { duration: 0.3, ease: [0.77, 0, 0.175, 1] } }}
                          >
                            <OppCard
                              o={o}
                              busy={busy === o.id_opportunity_match}
                              onOpen={() => setParam("abrir", o.id_opportunity_match)}
                              onInterested={() => setStatus(o, "interested")}
                              onDiscard={() => setStatus(o, "discarded")}
                              onUndo={() => setStatus(o, null)}
                              onParticipate={() => participate(o)}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </section>
                ))}
              {list && list.items.length < list.total && (
                <div className="flex justify-center">
                  <Button variant="outline" onClick={loadMore} loading={loadingMore}>
                    Carregar mais ({list.total - list.items.length})
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      <OppDetail
        o={detail}
        open={!!openId && !!detail}
        onOpenChange={(v) => !v && setParam("abrir", null)}
        busy={!!detail && busy === detail.id_opportunity_match}
        onStatus={(s) => detail && setStatus(detail, s)}
        onParticipate={() => detail && participate(detail)}
      />
    </div>
  )
}
