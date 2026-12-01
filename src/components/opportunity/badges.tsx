import { ClockIcon } from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { deadlineLabel } from "@/lib/format"

/** "Nova": a quiet pulsing dot and the word, for opportunities without an answer yet. */
export function NewBadge({ className, children = "Nova" }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-primary", className)}>
      <span className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary opacity-40 motion-reduce:animate-none" />
        <span className="relative size-2 rounded-full bg-primary" />
      </span>
      {children}
    </span>
  )
}

/** Deadline from `proposal_closes_at`; amber when three days or less remain. */
export function DeadlineBadge({ daysLeft, className }: { daysLeft: number; className?: string }) {
  if (daysLeft < 0) {
    return (
      <Badge variant="secondary" className={className}>
        Encerrada
      </Badge>
    )
  }
  return (
    <Badge variant={daysLeft <= 3 ? "warning" : "outline"} className={className}>
      <ClockIcon />
      {deadlineLabel(daysLeft)}
    </Badge>
  )
}
