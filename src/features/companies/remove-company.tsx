import { useNavigate } from "react-router"
import { useState } from "react"
import { Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toaster"
import { Card, IconDot } from "@/components/app/page"
import { ConfirmDialog } from "@/features/admin/confirm"
import { supplierName, useApp } from "@/features/app/app-provider"
import { apiMessage } from "@/lib/messages"
import type { Supplier } from "@/types/api"
import { deleteSupplierAction } from "@/features/onboarding/actions"

/** DELETE /internal/supplier/:id, after a confirmation. The CNPJ can be registered again later, from scratch. */
export function RemoveCompany({ supplier }: { supplier: Supplier }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { refresh } = useApp()
  const [asking, setAsking] = useState(false)
  const name = supplierName(supplier)

  return (
    <Card>
      <div className="flex gap-3 p-5">
        <IconDot icon={<Trash2Icon />} tone="bg-destructive-soft text-destructive" />
        <div className="text-sm">
          <p className="font-semibold">Remover empresa</p>
          <p className="text-muted-foreground">Ela sai da sua conta, junto com os interesses e as oportunidades.</p>
          <Button size="sm" variant="outline" className="mt-3 text-destructive" onClick={() => setAsking(true)}>
            Remover
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={`Remover ${name}?`}
        description="Você perde os interesses salvos e o histórico de oportunidades dela. Dá para cadastrar o CNPJ de novo, mas começando do zero."
        confirmLabel="Remover empresa"
        destructive
        onConfirm={async () => {
          const res = await deleteSupplierAction(supplier.id_supplier)
          setAsking(false)
          if (!res.ok) return toast({ tone: "error", title: "Não foi possível remover", description: apiMessage(res.code) })
          toast({ title: "Empresa removida", description: name })
          navigate("/empresas")
          refresh()
        }}
      />
    </Card>
  )
}
