export type PageMeta = { title?: string; description?: string; noindex?: boolean; status?: number; /** Same for everyone: a CDN may keep it. */ shared?: boolean }

const DEFAULT_TITLE = "Publikou · Compras públicas que combinam com você"
const DEFAULT_DESCRIPTION =
  "O Publikou lê o Portal Nacional de Contratações Públicas todo dia e mostra só as compras que combinam com a sua empresa, com uma nota de compatibilidade e o motivo."

/** Title and description of the current page, from the `handle` of its route (src/routes.tsx). */
export function pageMeta(matches: { handle?: unknown }[]) {
  const meta = (matches.at(-1)?.handle ?? {}) as PageMeta
  return {
    title: meta.title ? `${meta.title} · Publikou` : DEFAULT_TITLE,
    description: meta.description ?? DEFAULT_DESCRIPTION,
    noindex: meta.noindex ?? false,
    status: meta.status ?? 200,
    shared: meta.shared ?? false,
  }
}
