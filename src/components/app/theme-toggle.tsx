import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toggleTheme } from "@/lib/theme"

/** Light or dark. The icon comes from CSS because the server does not know which theme this browser uses. */
export function ThemeToggle({ className }: { className?: string }) {
  return (
    <Button variant="ghost" size="icon-sm" className={className} aria-label="Mudar entre tema claro e escuro" title="Mudar entre tema claro e escuro" onClick={toggleTheme}>
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  )
}
