import { FileTextIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { originUrl } from "@/lib/procurement-url"
import type { Opportunity } from "@/types/api"

/** "Ver proposta original": the page of the system where the buyer published it (`origin_url`). Nothing when the PNCP has none. */
export function OriginLink({ o, size, className }: { o: Opportunity; size?: "lg"; className?: string }) {
  const url = originUrl(o)
  if (!url) return null
  return (
    <Button asChild variant="outline" size={size} className={className}>
      <a href={url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
        <FileTextIcon /> Ver proposta original
      </a>
    </Button>
  )
}
