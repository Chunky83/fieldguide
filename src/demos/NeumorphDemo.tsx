import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "@ui-sdk/react/slider";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Toggle } from "@ui-sdk/react/toggle";
import { ArrowDownRight, ArrowUpLeft, Play, Radio } from "lucide-react";
import { cn } from "cn";
import { useState, type CSSProperties } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { formatRatio } from "@/lib/color";
import {
  accentOn,
  edgeContrast,
  faceEnds,
  faceFill,
  inkOn,
  shades,
  shadesUnderIcon,
  smallDepth,
  softShadow,
} from "@/lib/neumorph";

const FOCUS = "outline-offset-4 outline-[var(--nm-ink)]";
// Half of the size-20 button and of its size-6 icon.
const PLAY_RADIUS = 40;
const ICON_RADIUS = 12;

export default function NeumorphDemo() {
  const { distance, blur, shape, surface, ...values } = useSandbox("neumorphism").values;
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [volume, setVolume] = useState(60);

  const pair = shades(surface, values.contrast);
  const depth = { distance, blur };
  const small = smallDepth(depth);
  const sunk = shape === "Pressed";
  const down = playing || held;
  const ends = faceEnds(shape, surface, values.contrast);
  const face = faceFill(ends);
  const raisedSmall = { background: face, boxShadow: softShadow(small, pair, false) };
  const groove = { background: surface, boxShadow: softShadow(small, pair, true) };

  const play = {
    radius: PLAY_RADIUS,
    // A face that is already pressed in goes deeper.
    depth: sunk && down ? { distance: Math.round(distance * 1.5), blur } : depth,
    inset: sunk || down,
  };
  const ink = inkOn(surface, ...ends);
  const accent = accentOn(surface, ...ends);
  const playIcon = playing ? accentOn(...ends, ...shadesUnderIcon(surface, pair, play, ICON_RADIUS)) : ink;
  const ratio = edgeContrast(surface, pair, play);
  const seen = ratio >= 3;

  const swatches = [
    { name: "Light shadow", color: pair.light, Icon: sunk ? ArrowDownRight : ArrowUpLeft },
    { name: "Surface", color: surface, Icon: null },
    { name: "Dark shadow", color: pair.dark, Icon: sunk ? ArrowUpLeft : ArrowDownRight },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div
        className="overflow-hidden rounded-xl border border-[var(--fg-border)] px-6 py-6 sm:px-10"
        style={{ background: surface, color: ink, "--nm-ink": ink, "--nm-accent": accent } as CSSProperties}
      >
        <div className="mx-auto flex max-w-md flex-col gap-6">
          <div
            className="flex items-center gap-4 rounded-2xl p-4"
            style={{ background: face, boxShadow: softShadow(depth, pair, sunk) }}
          >
            <Radio aria-hidden className="size-7 shrink-0" strokeWidth={1.75} />
            <p className="min-w-0">
              <span className="block text-sm font-semibold">Evening radio</span>
              <span className="block text-[0.8125rem]">{playing ? "Playing" : "Paused"} in the living room</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
            <Toggle
              pressed={playing}
              onPressedChange={setPlaying}
              onPointerDown={() => setHeld(true)}
              onPointerUp={() => setHeld(false)}
              onPointerLeave={() => setHeld(false)}
              onPointerCancel={() => setHeld(false)}
              className={cn(
                "flex size-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-full",
                "text-xs font-semibold transition-shadow duration-150 focus-visible:outline-3",
                FOCUS,
              )}
              style={{ background: face, boxShadow: softShadow(play.depth, pair, play.inset) }}
            >
              <Play aria-hidden className="size-6 fill-current" style={{ color: playIcon }} />
              Play
            </Toggle>

            <div className="flex flex-col items-center gap-3">
              <Switch
                aria-label="Repeat"
                checked={repeat}
                onCheckedChange={setRepeat}
                className={cn(
                  "group flex h-8 w-14 cursor-pointer items-center rounded-full p-1 focus-visible:outline-3",
                  FOCUS,
                )}
                style={groove}
              >
                <SwitchThumb
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full",
                    "transition-transform duration-200 data-checked:translate-x-6",
                  )}
                  style={raisedSmall}
                >
                  <span
                    className={cn(
                      "size-2.5 rounded-full border-2 border-[var(--nm-ink)]",
                      "group-data-checked:border-[var(--nm-accent)] group-data-checked:bg-[var(--nm-accent)]",
                    )}
                  />
                </SwitchThumb>
              </Switch>
              <span aria-hidden className="text-xs font-semibold">
                Repeat {repeat ? "on" : "off"}
              </span>
            </div>

            <Slider value={volume} onValueChange={(next) => setVolume(Number(next))} className="min-w-32 flex-1">
              <SliderControl className="flex h-8 w-full cursor-pointer touch-none items-center">
                <SliderTrack className="h-3 w-full rounded-full" style={groove}>
                  <SliderIndicator className="rounded-full bg-[var(--nm-accent)]" />
                  <SliderThumb
                    aria-label="Volume"
                    className={cn(
                      "flex size-6 cursor-grab items-center justify-center rounded-full",
                      "has-[:focus-visible]:outline-3 data-dragging:cursor-grabbing",
                      FOCUS,
                    )}
                    style={raisedSmall}
                  >
                    <span aria-hidden className="size-2.5 rounded-full bg-[var(--nm-accent)]" />
                  </SliderThumb>
                </SliderTrack>
              </SliderControl>
              <span aria-hidden className="mt-2 block text-center text-xs font-semibold tabular-nums">
                Volume {volume}
              </span>
            </Slider>
          </div>

          <figure className="@container">
            <figcaption className="text-center text-[0.8125rem] font-semibold text-balance">
              The whole look is one color and two shadows
            </figcaption>
            <ul
              className={cn(
                "mt-2 grid grid-cols-3 overflow-hidden rounded-md border border-[var(--nm-ink)]/45",
                "text-center text-xs font-medium",
              )}
            >
              {swatches.map(({ name, color, Icon }) => (
                <li
                  key={name}
                  className="flex min-h-7 items-center justify-center gap-1 px-1"
                  style={{ background: color, color: inkOn(color) }}
                >
                  {Icon && <Icon aria-hidden className="hidden size-3.5 shrink-0 @sm:block" />}
                  {name}
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </div>
      <Verdict ok={seen}>
        {seen
          ? `The contrast between this button's edge and the surface is ${formatRatio(ratio)} to 1, so the edge can be seen. `
          : `The contrast between this button's edge and the surface is ${formatRatio(ratio)} to 1, and below 3 to 1 an edge is hard to see. `}
        {seen
          ? "Keep the icon and the label: they still say what it does."
          : "People with low vision find the button by its icon and label, so never leave those out."}
      </Verdict>
    </div>
  );
}
