"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon, LockIcon } from "lucide-react"
import { Input } from "@/components/ui/input"

/** Password field with a show/hide toggle. */
export function PasswordInput(props: Omit<React.ComponentProps<typeof Input>, "type" | "icon" | "trailing">) {
  const [visible, setVisible] = React.useState(false)
  const label = visible ? "Ocultar senha" : "Mostrar senha"
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      icon={<LockIcon />}
      trailing={
        <button
          type="button"
          aria-label={label}
          title={label}
          onClick={() => setVisible((v) => !v)}
          className="grid size-8 place-items-center rounded-full text-faint transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none [&_svg]:size-4"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  )
}
