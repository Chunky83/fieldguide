import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { Play, Sun } from "lucide-react";
import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type CSSProperties } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { useSandbox } from "@/components/sandbox/useSandbox";

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.13" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 0.15 0 0 0 0 0.08 0 0 0 0 0.03 0 0 0 1.8 -0.6"/></filter><rect width="640" height="240" filter="url(#g)"/></svg>',
)}")`;

const MATERIALS = {
  Plastic: { face: "#dfe3e8", faceInk: "#1f2937", part: "#f3f4f6", partInk: "#1f2937", texture: "none" },
  Metal: {
    face: "#b4bac4",
    faceInk: "#1f2937",
    part: "#dfe3e8",
    partInk: "#1f2937",
    texture: "repeating-linear-gradient(rgb(255 255 255 / 0.22) 0 1px, rgb(0 0 0 / 0.07) 1px 2px, transparent 2px 4px)",
  },
  Wood: { face: "#7c4f29", faceInk: "#fff7ea", part: "#f3e6cf", partInk: "#3b2412", texture: GRAIN },
};

const LEDS = ["#22c55e", "#22c55e", "#22c55e", "#22c55e", "#22c55e", "#22c55e", "#fbbf24", "#fbbf24", "#ef4444", "#ef4444"];

interface Surface {
  color: string;
  // In degrees: 0 is from the right, 90 from above.
  light: number;
  realism: number;
  depth: number;
  sunk?: boolean;
  shine?: number;
}

function lit({ color, light, realism, depth, sunk, shine = 0.8 }: Surface): CSSProperties {
  const angle = (light * Math.PI) / 180;
  const away = (distance: number) =>
    `${(-Math.cos(angle) * distance).toFixed(1)}px ${(Math.sin(angle) * distance).toFixed(1)}px`;
  const white = (alpha: number) => `rgb(255 255 255 / ${(alpha * realism).toFixed(3)})`;
  const black = (alpha: number) => `rgb(0 0 0 / ${(alpha * realism).toFixed(3)})`;

  return {
    background: `linear-gradient(${270 - light + (sunk ? 180 : 0)}deg, ${white(shine)}, ${white(0)} 45%, ${black(0.16)}), ${color}`,
    boxShadow: sunk
      ? `inset ${away(3)} 5px ${black(0.38)}, ${away(1)} 0 ${white(0.7)}`
      : `${away(depth)} ${depth * 1.8}px ${black(0.38)}, inset ${away(1.5)} 0 ${white(0.9)}, inset ${away(-1.5)} 0 ${black(0.16)}, 0 0 0 1px ${black(0.22)}`,
  };
}

export default function SkeuoDemo() {
  const { material, travel, light, ...values } = useSandbox("skeuomorphism").values;
  const realism = values.realism / 100;
  const { face, faceInk, part, partInk, texture } = MATERIALS[material];
  const [power, setPower] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const [volume, setVolume] = useState(6);
  const [beat, setBeat] = useState(0);
  const still = useReducedMotion();
  const knob = useRef<HTMLInputElement>(null);
  const volumeId = useId();
  const down = playing || held;
  const level = !power || !playing ? 0 : still ? volume : beat;

  useAnimationFrame((time) => {
    if (!power || !playing || still) return;
    const swing = 0.25 + 0.5 * Math.abs(Math.sin(time / 190)) + 0.3 * Math.abs(Math.sin(time / 470));
    setBeat(Math.round(volume * swing));
  });

  const turn = useDrag({
    from: () => volume,
    move: (start, x, y) => setVolume(Math.min(10, Math.max(0, Math.round(start + (x - y) / 14)))),
  });

  const angle = (light * Math.PI) / 180;
  const reach = Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));

  return (
    <div className="flex flex-col gap-3">
      <div className="relative rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-well)] p-9 sm:px-12">
        {realism > 0 && (
          <Sun
            aria-hidden
            className="absolute size-5 -translate-1/2 text-[var(--fg-amber)] transition-[left,top] duration-300"
            style={{
              left: `calc(50% + ${(Math.cos(angle) / reach) * 50}% - ${(Math.cos(angle) / reach) * 18}px)`,
              top: `calc(50% - ${(Math.sin(angle) / reach) * 50}% + ${(Math.sin(angle) / reach) * 18}px)`,
            }}
          />
        )}
        <div
          data-testid="skeuo-device"
          className="relative rounded-2xl text-xs font-medium"
          style={{ color: faceInk, ...lit({ color: face, light, realism, depth: 7, shine: 0.12 }) }}
        >
          <span
            aria-hidden
            className="absolute inset-px rounded-[inherit]"
            style={{ backgroundImage: texture, opacity: realism }}
          />
          <div className="relative flex flex-wrap items-center justify-around gap-x-5 gap-y-6 px-5 py-7">
            <div className="flex flex-col items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{
                    background: power ? "#22c55e" : "#4b5563",
                    boxShadow: power ? `0 0 ${8 * realism}px ${2 * realism}px rgb(34 197 94 / 0.7)` : "none",
                  }}
                />
                Power
              </span>
              <Switch
                data-testid="skeuo-switch"
                aria-label="Power"
                checked={power}
                onCheckedChange={setPower}
                className="flex h-8 w-15 cursor-pointer items-center rounded-full p-1 outline-offset-3 outline-current focus-visible:outline-3"
                style={lit({ color: power ? "#2563eb" : "#6b7280", light, realism, depth: 3, sunk: true, shine: 0.2 })}
              >
                <SwitchThumb
                  className="size-6 rounded-full transition-transform duration-200 data-checked:translate-x-7"
                  style={lit({ color: "#f3f4f6", light, realism, depth: 2 })}
                />
              </Switch>
            </div>
            <button
              type="button"
              data-testid="skeuo-play"
              aria-pressed={playing}
              onClick={() => setPlaying(!playing)}
              onPointerDown={() => setHeld(true)}
              onPointerUp={() => setHeld(false)}
              onPointerLeave={() => setHeld(false)}
              onPointerCancel={() => setHeld(false)}
              className="flex h-13 cursor-pointer items-center gap-2 rounded-xl px-6 text-[0.9375rem] font-semibold outline-offset-3 outline-current transition-[translate] duration-75 focus-visible:outline-3"
              style={{
                color: partInk,
                translate: `0 ${down ? travel : 0}px`,
                ...lit({ color: part, light, realism, depth: 2 + travel, sunk: down }),
              }}
            >
              <Play aria-hidden className="size-4 fill-current" />
              Play
            </button>
            <div className="flex flex-col items-center gap-2">
              <label htmlFor={volumeId}>Volume {volume}</label>
              <span className="relative block size-18">
                <input
                  ref={knob}
                  id={volumeId}
                  type="range"
                  min={0}
                  max={10}
                  value={volume}
                  onChange={(event) => setVolume(event.target.valueAsNumber)}
                  className="peer sr-only"
                />
                <svg viewBox="-36 -36 72 72" aria-hidden className="absolute inset-0">
                  {LEDS.map((_, i) => (
                    <line
                      key={i}
                      y1="-35"
                      y2="-31"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      opacity={i < volume ? 1 : 0.4}
                      transform={`rotate(${i * 30 - 135})`}
                    />
                  ))}
                </svg>
                <span
                  data-testid="skeuo-knob"
                  onPointerDown={(event) => {
                    turn.onPointerDown(event);
                    knob.current?.focus({ preventScroll: true });
                  }}
                  className="absolute inset-2 cursor-ns-resize touch-none rounded-full outline-offset-3 outline-current peer-focus-visible:outline-3"
                  style={lit({ color: part, light, realism, depth: 4 })}
                >
                  <span className="absolute inset-0" style={{ rotate: `${volume * 27 - 135}deg` }}>
                    <span
                      className="absolute top-1.5 left-1/2 h-3.5 w-1 -translate-x-1/2 rounded-full"
                      style={{ background: partInk }}
                    />
                  </span>
                </span>
              </span>
            </div>
            <span
              aria-hidden
              data-testid="skeuo-meter"
              className="flex flex-col-reverse gap-[3px] rounded-md p-1.5"
              style={lit({ color: "#1f2937", light, realism, depth: 0, sunk: true, shine: 0 })}
            >
              {LEDS.map((color, i) => (
                <span
                  key={i}
                  className="h-1.5 w-6 rounded-[2px]"
                  style={{
                    background: i < level ? color : "#4b5563",
                    boxShadow: i < level && realism > 0 ? `0 0 ${6 * realism}px ${color}` : "none",
                  }}
                />
              ))}
            </span>
          </div>
        </div>
      </div>
      <p className="fg-note">
        {realism === 0
          ? "Flat. Every control still works, but nothing hints at how it would feel. Raise Realism to bring the material back."
          : travel === 0
            ? "The shading promises a button, but nothing moves when you press it. Add some travel and press Play again."
            : `Press Play: it sinks ${travel}px and stays down, like a button on an old cassette player. The shine faces the light, and the shadow falls away from it.`}
      </p>
    </div>
  );
}
