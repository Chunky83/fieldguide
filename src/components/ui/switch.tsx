import * as React from "react"
import { Switch as SwitchPrimitive, SwitchThumb } from "@ui-sdk/react/switch"
import { cn } from "cn"

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive> & { className?: string }) {
  return (
    <SwitchPrimitive
      className={cn(
        "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-[var(--fg-control)] p-0.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:bg-[var(--fg-accent-fill)]",
        className
      )}
      {...props}
    >
      <SwitchThumb className="size-4 rounded-full bg-white shadow-sm transition-transform data-checked:translate-x-4" />
    </SwitchPrimitive>
  )
}

export { Switch }
