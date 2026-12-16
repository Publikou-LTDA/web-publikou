import { useState } from "react"
import { SearchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toaster"
import { AppDialog, Card, CardFoot, CardHead, LoadError, Skeleton } from "@/components/app/page"
import { Field } from "@/components/form/field"
import { FormAlert } from "@/components/form/form-alert"
import { invalidate, useDebounced, useRemote } from "@/hooks/use-remote"
import { formatShortDate } from "@/lib/dates"
import { internalGet } from "@/lib/internal"
import { apiMessage } from "@/lib/messages"
import type { Paginated, Plan, UserRow } from "@/types/api"
import { setUserPlanAction } from "./actions"
import { integer } from "./common"

const PAGE_SIZE = 10

/** PUT /internal/user/:id/plan: ends the plan in effect and starts the chosen one. */
function ChangePlanDialog({ user, plans, onClose }: { user: UserRow; plans: Plan[]; onClose: () => void }) {
  const toast = useToast()
  const [choice, setChoice] = useState(user.id_plan)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save() {
    setBusy(true)
    setError(null)
    const res = await setUserPlanAction(user.id_user, choice)
    setBusy(false)
    if (!res.ok) return setError(res.status === 404 ? "Usuário ou plano não encontrado." : apiMessage(res.code))
    toast({ title: "Plano trocado", description: `${user.full_name} agora está no ${plans.find((p) => p.id_plan === choice)?.name ?? "novo plano"}.` })
    invalidate("admin:users")
    onClose()
  }

  return (
    <AppDialog
      open
      onClose={() => !busy && onClose()}
      title={`Trocar o plano de ${user.full_name}`}
      description={user.email}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button onClick={save} loading={busy} disabled={choice === user.id_plan}>
            Trocar plano
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <FormAlert show={!!error} title={error ?? ""} />
        <Field id="np" label="Plano">
          <Select id="np" value={choice} onChange={(e) => setChoice(e.target.value)}>
            {plans.map((p) => (
              <option key={p.id_plan} value={p.id_plan}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </AppDialog>
  )
}

/** GET /internal/user?q= — search by name, e-mail or CNPJ, most recent first. */
export function UsersAdmin({ plans }: { plans: Plan[] }) {
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)
  const [changing, setChanging] = useState<UserRow | null>(null)
  const q = useDebounced(query.trim(), 300)
  const users = useRemote(`admin:users:${q}:${page}`, (signal) => internalGet<Paginated<UserRow>>("/user", { q, page, page_size: PAGE_SIZE }, { signal }))
  const pages = users.data ? Math.max(1, Math.ceil(users.data.total / PAGE_SIZE)) : 1

  return (
    <Card>
      <CardHead band title="Usuários" description="Busque por nome, e-mail ou CNPJ para trocar o plano." />
      <div className="p-5 pb-4">
        <Input
          icon={<SearchIcon />}
          type="search"
          aria-label="Buscar usuário"
          placeholder="Nome, e-mail ou CNPJ"
          maxLength={100}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
        />
      </div>
      {users.error ? (
        <div className="px-5 pb-5">
          <LoadError error={users.error} onRetry={users.retry} />
        </div>
      ) : !users.data ? (
        <div className="px-5 pb-5">
          <Skeleton className="h-48" />
        </div>
      ) : users.data.data.length === 0 ? (
        <p className="px-5 pb-8 text-center text-sm text-muted-foreground">Nenhum usuário encontrado.</p>
      ) : (
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-subtle text-left text-xs text-muted-foreground">
              <tr>
                {["Usuário", "Plano", "Empresas", "Desde", ""].map((h, i) => (
                  <th key={i} className="px-5 py-3 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.data.data.map((u) => (
                <tr key={u.id_user} className="hover:bg-subtle">
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{u.full_name}</span>
                      {u.type === "adm" && <Badge variant="blue">Administrador</Badge>}
                      {!u.email_verified_at && <Badge variant="warning">E-mail não confirmado</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">{u.plan_name}</td>
                  <td className="num px-5 py-3">{u.supplier_count}</td>
                  <td className="num px-5 py-3 whitespace-nowrap text-muted-foreground">{formatShortDate(u.created_at)}</td>
                  <td className="px-5 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => setChanging(u)}>
                      Trocar plano
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {users.data && users.data.total > 0 && (
        <CardFoot>
          <span className="text-xs text-muted-foreground">{integer.format(users.data.total)} no total</span>
          <span className="flex-1" />
          {pages > 1 && (
            <>
              <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span className="num text-xs text-muted-foreground">
                {page} / {pages}
              </span>
              <Button size="sm" variant="ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Próxima
              </Button>
            </>
          )}
        </CardFoot>
      )}
      {changing && <ChangePlanDialog user={changing} plans={plans} onClose={() => setChanging(null)} />}
    </Card>
  )
}
