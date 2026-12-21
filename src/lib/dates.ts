/** Dates come in UTC; the product runs on Brasília time (America/Sao_Paulo). */
const TZ = "America/Sao_Paulo"

const dayMonth = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "long", day: "2-digit", month: "2-digit" })
const dateTime = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
const date = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "long", year: "numeric" })
const shortDate = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" })
const short = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit" })
const time = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })

/** "segunda-feira, 30/11" */
export const formatDayMonth = (iso: string) => dayMonth.format(new Date(iso))
/** "23/11/2026, 15:00" */
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
/** "23 de novembro de 2026" */
export const formatDate = (iso: string) => date.format(new Date(iso))
/** "23/11/2026" */
export const formatShortDate = (iso: string) => shortDate.format(new Date(iso))
/** "23/11" */
export const formatShortDay = (iso: string) => short.format(new Date(iso))
const weekdayDate = new Intl.DateTimeFormat("pt-BR", { timeZone: TZ, weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })

/**
 * Deadline with the time, because most procurements stop taking proposals in the morning: "hoje às 08:00",
 * "amanhã às 09:00", "23/12 às 08:00". `days` comes from `daysUntil`.
 */
export function formatDeadline(iso: string, days: number) {
  const day = days === 0 ? "hoje" : days === 1 ? "amanhã" : formatShortDay(iso)
  return `${day} às ${time.format(new Date(iso))}`
}
/** "quinta-feira, 07/01/2027, às 07:00" */
export const formatFullDeadline = (iso: string) => `${weekdayDate.format(new Date(iso))}, às ${time.format(new Date(iso))}`

/** "23/11 07:18" */
export const formatShortDateTime = (iso: string) => `${short.format(new Date(iso))} ${time.format(new Date(iso))}`

const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" })

/** "há 2 dias", "em 3 horas" */
export function relativeTime(iso: string, now = Date.now()) {
  const diff = (new Date(iso).getTime() - now) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return "agora"
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute")
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour")
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day")
  return rtf.format(Math.round(diff / (86400 * 30)), "month")
}

/** Whole days until the deadline, in Brasília: 0 = today, negative = closed. */
export function daysUntil(iso: string, now = new Date()) {
  const key = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d)
  const a = new Date(key(now) + "T00:00:00Z").getTime()
  const b = new Date(key(new Date(iso)) + "T00:00:00Z").getTime()
  if (new Date(iso).getTime() < now.getTime()) return -1
  return Math.round((b - a) / 86400000)
}

/** "1h 20min", "35 s" */
export function formatDuration(fromIso: string, toIso: string | null, now = Date.now()) {
  const ms = (toIso ? new Date(toIso).getTime() : now) - new Date(fromIso).getTime()
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)}h ${m % 60}min`
}
