import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono, Outfit } from "next/font/google"
import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], display: "swap" })
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin", "latin-ext"], display: "swap" })
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], display: "swap" })

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Publikou · Compras públicas que combinam com você",
    template: "%s · Publikou",
  },
  description:
    "O Publikou lê o Portal Nacional de Contratações Públicas todo dia e mostra só as compras que combinam com a sua empresa, com uma nota de compatibilidade e o motivo.",
  keywords: ["licitações", "compras públicas", "PNCP", "pregão", "dispensa", "MEI", "ME", "EPP", "fornecedor"],
  icons: { icon: "/brand/publikou-simbolo.svg" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Publikou",
    title: "Publikou · Compras públicas que combinam com você",
    description: "As compras do governo que combinam com a sua empresa, todo dia, com nota e motivo.",
  },
}

export const viewport: Viewport = {
  themeColor: "#18181b",
  colorScheme: "dark",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The site uses the dark (black) theme by default.
    <html lang="pt-BR" className={`dark ${inter.variable} ${outfit.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh bg-background text-foreground antialiased">{children}</body>
    </html>
  )
}
