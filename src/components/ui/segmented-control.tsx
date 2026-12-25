import * as React from "react"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"
import { cn } from "cn"

function Segments({
  className,
  options,
  ...props
}: Omit<React.ComponentProps<typeof SegmentedControl>, "children"> & {
  className?: string
  options: readonly string[]
}) {
  return (
    <SegmentedControl
      className={cn(
        "relative isolate grid rounded-lg bg-[var(--fg-well)] p-0.5",
        // Four long names do not fit side by side in the panel.
        options.length > 3 && options.some((option) => option.length > 8)
          ? "grid-cols-2"
          : "auto-cols-fr grid-flow-col",
        className
      )}
      {...props}
    >
      <SegmentedControlIndicator className="absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-1 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-[calc(var(--radius-sm)-1px)] bg-[var(--fg-pill)] shadow-sm transition-[top,left,width] duration-200 ease-out not-data-visible:hidden data-[activation-direction=none]:transition-none" />
      {options.map((option) => (
        <SegmentedControlItem
          key={option}
          value={option}
          className="min-h-7 cursor-pointer rounded-[calc(var(--radius-sm)-1px)] px-2 py-1 text-[0.8125rem] leading-tight text-[var(--fg-secondary)] transition-colors outline-none hover:text-[var(--fg-text)] focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:font-medium data-checked:text-[var(--fg-text)]"
        >
          {option}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

// For a choice that can also be empty, like presets once you change something.
function Chips({
  className,
  options,
  ...props
}: Omit<React.ComponentProps<typeof SegmentedControl>, "children"> & {
  className?: string
  options: readonly string[]
}) {
  return (
    <SegmentedControl className={cn("flex flex-wrap gap-1.5", className)} {...props}>
      {options.map((option) => (
        <SegmentedControlItem
          key={option}
          value={option}
          className="min-h-7 cursor-pointer rounded-full border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] px-2.5 text-[0.8125rem] text-[var(--fg-text)] transition-colors outline-none hover:border-[var(--fg-accent)] focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-[var(--fg-accent)] data-checked:bg-[var(--fg-hero)] data-checked:font-medium"
        >
          {option}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

export { Chips, SegmentedControl, SegmentedControlItem, Segments }
