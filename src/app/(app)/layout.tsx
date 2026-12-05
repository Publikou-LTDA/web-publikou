import { Toaster } from "@/components/ui/toaster"
import { AppProvider } from "@/features/app/app-provider"
import { AppShell } from "@/features/app/app-shell"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <Toaster>
        <AppShell>{children}</AppShell>
      </Toaster>
    </AppProvider>
  )
}
