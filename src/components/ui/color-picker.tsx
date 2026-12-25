import {
  ColorPicker as ColorPickerPrimitive,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
} from "@ui-sdk/react/color-picker"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import { usePopupInSight } from "@/hooks/usePopupInSight"

const thumb =
  "size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-(--color-picker-color) shadow-[0_0_0_1px_rgb(0_0_0/0.4)] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/50"

function ColorPicker({
  label,
  value,
  onValueChange,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
}) {
  const { open, setOpen, button } = usePopupInSight()

  return (
    <ColorPickerPrimitive aria-label={label} value={value} onValueChange={onValueChange}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          ref={button}
          aria-label={`${label}, ${value}`}
          className="flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] pr-2.5 pl-1.5 font-mono text-xs text-[var(--fg-text)] transition-colors outline-none hover:border-[var(--fg-accent)] focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ColorPickerSwatch className="size-5 rounded-md bg-(--color-picker-color) shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]" />
          {value}
        </PopoverTrigger>
        <PopoverContent className="m-0 w-56 rounded-xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-3 text-[var(--fg-text)] shadow-lg outline-none">
          <ColorPickerArea className="relative h-36 cursor-crosshair touch-none rounded-lg bg-(image:--color-area-background)">
            <ColorPickerAreaThumb className={thumb} />
          </ColorPickerArea>
          <ColorPickerSlider
            channel="hue"
            className="relative mt-3 h-3 cursor-pointer touch-none rounded-full bg-(image:--color-slider-spectrum)"
          >
            <ColorPickerSliderThumb className={`${thumb} top-1/2`} />
          </ColorPickerSlider>
          <ColorPickerInput
            aria-label={`${label} as hex`}
            className="mt-3 h-8 w-full rounded-lg border border-input bg-transparent px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </PopoverContent>
      </Popover>
    </ColorPickerPrimitive>
  )
}

export { ColorPicker }
