import { redirect } from "next/navigation"

/** Editing what the company sells is a dialog on the company page now. */
export default async function PreferencesRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/empresas/${encodeURIComponent(id)}?editar=1`)
}
