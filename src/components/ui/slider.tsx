import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider"

// The hidden range input inside the thumb takes focus, so the ring sits there.
function SliderBar() {
  return (
    <SliderControl className="flex h-6 w-full cursor-pointer touch-none items-center">
      <SliderTrack className="h-1.5 w-full rounded-full bg-[var(--fg-track)]">
        <SliderIndicator className="rounded-full bg-[var(--fg-accent)]" />
        <SliderThumb className="size-4 cursor-grab rounded-full border-2 border-[var(--fg-accent)] bg-white transition-shadow duration-150 hover:ring-4 hover:ring-ring/25 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/50 data-dragging:cursor-grabbing data-dragging:ring-4 data-dragging:ring-ring/35" />
      </SliderTrack>
    </SliderControl>
  )
}

export { Slider, SliderBar, SliderValue }
