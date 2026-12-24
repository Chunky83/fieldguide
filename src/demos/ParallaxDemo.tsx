import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { useDrag } from "@/components/demo/useDrag";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Slider, SliderBar, SliderValue } from "@/components/ui/slider";
import { cn } from "cn";
import {
  describeHeight,
  describeView,
  formatSpeed,
  layerDepth,
  layerIds,
  moveView,
  offset,
  speed,
  VIEW_LIMIT,
  type LayerId,
} from "@/lib/parallax";

const WIDTH = 640;
const HEIGHT = 300;
// How far the nearest layer goes at a full view, in the picture's units.
const TRAVEL = { x: 110, y: 30 };
const KEY_STEP = 10;
const ARROWS: Record<string, readonly [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

const PINES = [
  [-105, 250, 46], [-58, 244, 34], [8, 240, 50], [52, 244, 32], [148, 248, 42], [186, 244, 28],
  [320, 242, 46], [418, 244, 30], [458, 242, 48], [545, 240, 36], [612, 244, 52], [695, 248, 40], [748, 242, 30],
] as const;
const POSTS = [-110, -62, -14, 34, 82, 130, 490, 538, 586, 634, 682, 730];

const SUN = <circle data-testid="parallax-sun" cx={320} cy={46} r={24} fill="#fbbf24" />;

// Each pin sits on the landmark of its layer, and at a centered view they all share one line.
const LAYERS: Record<LayerId, { name: string; pin: number; art: ReactNode }> = {
  sun: {
    name: "Sun",
    pin: 46,
    art: (
      <>
        {SUN}
        {[[96, 62], [486, 40], [668, 78], [-70, 34]].map(([x, y]) => (
          <path
            key={x}
            d={`M${x} ${y}a14 14 0 0 1 24-9a18 18 0 0 1 32 4a12 12 0 0 1 2 23h-54a10 10 0 0 1-4-18z`}
            fill="#ffffff"
          />
        ))}
      </>
    ),
  },
  mountains: {
    name: "Mountains",
    pin: 88,
    art: (
      <>
        <path
          d="M-140 400V176L-52 118L28 172L128 100L214 176L320 88L424 180L504 118L592 180L690 106L780 170V400Z"
          fill="#8199c4"
        />
        <path
          d="M-140 400V226C-40 196 60 236 170 214C280 194 380 238 490 212C590 192 690 230 780 206V400Z"
          fill="#6e86b4"
        />
        <path
          d="M298 106L320 88L342 107L332 103L322 113L311 102ZM108 115L128 100L149 117L137 113L128 122
            L119 112Z"
          fill="#f8fafc"
        />
        <path
          d="M670 122L690 106L709 121L698 118L690 127L681 118ZM486 131L504 118L521 130L511 128L503 135
            L496 128Z"
          fill="#f8fafc"
        />
      </>
    ),
  },
  hills: {
    name: "Hills",
    pin: 158,
    art: (
      <>
        <path
          d="M-140 400V196C-60 158 0 218 90 196C170 176 236 180 320 184C420 190 470 150 560 172C640 192 700 164 780 182V400Z"
          fill="#5c9c78"
        />
        <path d="M307 172h26v18h-26z" fill="#fef3c7" />
        <path d="M301 173L320 158L339 173Z" fill="#b4472f" />
        <path d="M316 179h8v11h-8z" fill="#7c2d12" />
      </>
    ),
  },
  trees: {
    name: "Trees",
    pin: 196,
    art: (
      <>
        <path
          d="M-140 400V246C0 226 100 254 220 240C300 232 380 250 460 238C560 228 660 254 780 238V400Z"
          fill="#2c6a4b"
        />
        {PINES.map(([x, base, tall]) => (
          <path
            key={x}
            d={[
              `M${x} ${base - tall}`,
              `l${tall * 0.27} ${tall * 0.48}h${-tall * 0.1}l${tall * 0.25} ${tall * 0.52}`,
              `h${-tall * 0.84}l${tall * 0.25} ${-tall * 0.52}h${-tall * 0.1}z`,
            ].join("")}
            fill="#1d5038"
          />
        ))}
      </>
    ),
  },
  front: {
    name: "Front",
    pin: 250,
    art: (
      <>
        <path
          d="M-140 400V274C-40 258 80 292 200 280C300 270 420 290 500 276C600 262 700 288 780 270V400Z"
          fill="#18301f"
        />
        <path d={POSTS.map((x) => `M${x} 252h8v42h-8z`).join("")} fill="#8a5a33" />
        <path d="M-140 262H134v5H-140zM490 262H780v5H490z" fill="#8a5a33" />
        <path d="M316 254h8v44h-8z" fill="#8a5a33" />
        <path d="M300 242h34l10 9l-10 9h-34z" fill="#c2854a" />
      </>
    ),
  },
};

export default function ParallaxDemo() {
  const { values, set } = useSandbox("parallax");
  const { depth, layers, axis, position } = values;
  const both = axis === "Both ways";
  const picture = useRef<HTMLButtonElement>(null);
  const sky = useId();

  const stack = layerIds(layers).map((id, index) => {
    const at = layerDepth(index, layers);
    const x = -(offset(position.x, at, depth) / VIEW_LIMIT) * TRAVEL.x;
    const y = both ? (offset(position.y, at, depth) / VIEW_LIMIT) * TRAVEL.y : 0;
    return { id, at, ...LAYERS[id], factor: speed(at, depth), x: x || 0, y: y || 0 };
  });

  const drag = useDrag({
    from: () => position,
    move: (start, right, down) => {
      const scale = (picture.current?.clientWidth || WIDTH) / WIDTH;
      // The nearest layer stays under the pointer, so the view goes the other way.
      set({
        position: moveView(
          start,
          (-right / scale / TRAVEL.x) * VIEW_LIMIT,
          both ? (down / scale / TRAVEL.y) * VIEW_LIMIT : 0,
        ),
      });
    },
  });

  function onKeyDown(event: KeyboardEvent) {
    const arrow = ARROWS[event.key];
    if (!arrow || (!both && arrow[1] !== 0)) return;
    event.preventDefault();
    const step = event.shiftKey ? KEY_STEP * 3 : KEY_STEP;
    set({ position: moveView(position, arrow[0] * step, arrow[1] * step) });
  }

  const keys = both ? "arrow keys" : "Left and Right arrow keys";
  const flat = depth === 0;
  const strong = depth >= 90;
  const home = position.x === 0 && (!both || position.y === 0);

  return (
    <div className="flex flex-col gap-3">
      <button
        ref={picture}
        type="button"
        data-testid="parallax-picture"
        aria-label={`Landscape. Drag it, or use the ${keys}, to move the view.`}
        {...drag}
        onKeyDown={onKeyDown}
        className={cn(
          "block w-full cursor-grab overflow-hidden rounded-xl border border-[var(--fg-border-strong)]",
          "outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:cursor-grabbing",
          both ? "touch-none" : "touch-pan-y",
        )}
      >
        <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block h-auto w-full">
          <defs>
            <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8ecdf4" />
              <stop offset="0.7" stopColor="#fde6c8" />
            </linearGradient>
          </defs>
          <rect width={WIDTH} height={HEIGHT} fill={`url(#${sky})`} />
          {stack.map((layer, index) => (
            <g key={layer.id} transform={`translate(${layer.x} ${layer.y})`}>
              {/* Without a layer of its own the sun rides on the farthest one, so it never adds a speed. */}
              {index === 0 && layer.id !== "sun" && SUN}
              {layer.art}
            </g>
          ))}
          <path d="M320 18V292" stroke="#ffffff" strokeWidth={4} opacity={0.85} />
          <path d="M320 18V292" stroke="#111827" strokeWidth={1.5} strokeDasharray="6 5" />
          {stack.map((layer) => {
            const trail = `M320 ${layer.pin}l${layer.x} ${layer.y}`;
            return (
              <g key={layer.id}>
                <path d={trail} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
                <path d={trail} stroke="#111827" strokeWidth={2.5} />
                <circle cx={320} cy={layer.pin} r={4} fill="#111827" stroke="#ffffff" strokeWidth={1.5} />
                <circle
                  data-testid={`parallax-pin-${layer.id}`}
                  cx={320 + layer.x}
                  cy={layer.pin + layer.y}
                  r={7}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={3}
                />
              </g>
            );
          })}
        </svg>
      </button>

      <Verdict ok={!flat && !strong}>
        {flat
          ? "Every layer moves the same distance, so the dots stay in one straight line and the scene looks flat."
          : home
            ? "Every dot is on its mark. Move the view: the front dot travels the most, the back one the least."
            : "The dots started on the black marks. The front one has traveled the most and the back one the least."}
        {strong && " This much difference is a lot: on a moving page it can make people dizzy."}
        {!flat && !strong && " That difference is the depth."}
      </Verdict>

      <div className="flex flex-col gap-1.5">
        <p className="fg-note">Drag the picture, press the {keys} on it, or use the slider{both && "s"}.</p>
        <div className={cn("grid gap-x-6 gap-y-1.5", both && "xl:grid-cols-2")}>
          <ViewSlider
            label={both ? "View, sideways" : "View"}
            value={position.x}
            format={describeView}
            onChange={(x) => set({ position: { x, y: position.y } })}
          />
          {both && (
            <ViewSlider
              label="View, up and down"
              value={position.y}
              format={describeHeight}
              onChange={(y) => set({ position: { x: position.x, y } })}
            />
          )}
        </div>
      </div>

      <figure className="rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] px-3 py-2.5">
        <figcaption className="fg-note mb-1">
          {both
            ? "Side view, far to near: how far each layer has moved sideways, how far up or down, and its speed."
            : "Side view, far to near: how far each layer has moved sideways, and its speed."}
        </figcaption>
        <ul className="flex flex-col">
          {stack.map((layer) => {
            // Percent of the track, on either side of its middle.
            const reach = layer.factor * 46;
            const moved = -(position.x / VIEW_LIMIT) * reach;
            return (
              <li
                key={layer.id}
                className={cn(
                  "grid items-center gap-2",
                  both ? "grid-cols-[5.25rem_minmax(0,1fr)_4.5rem_3rem]" : "grid-cols-[5.25rem_minmax(0,1fr)_3rem]",
                )}
              >
                <span className="text-[0.8125rem] text-[var(--fg-text)]">{layer.name}</span>
                <span aria-hidden className="relative block h-5">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--fg-track)]" />
                  <span
                    className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-[var(--fg-well)]"
                    style={{ left: `${50 - reach}%`, width: `${reach * 2}%` }}
                  />
                  <span className="absolute inset-y-0 left-1/2 w-px bg-[var(--fg-edge)]" />
                  <span
                    className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-[var(--fg-accent)]"
                    style={{ left: `${50 + Math.min(0, moved)}%`, width: `${Math.abs(moved)}%` }}
                  />
                  {moved !== 0 && (
                    <span
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 border-y-[5px] border-y-transparent",
                        moved < 0
                          ? "border-r-[7px] border-r-[var(--fg-accent)]"
                          : "-translate-x-full border-l-[7px] border-l-[var(--fg-accent)]",
                      )}
                      style={{ left: `${50 + moved}%` }}
                    />
                  )}
                </span>
                {both && (
                  <span className="text-right font-mono text-xs text-[var(--fg-text)] tabular-nums">
                    {describeHeight(-Math.round(offset(position.y, layer.at, depth)))}
                  </span>
                )}
                <span className="text-right font-mono text-xs text-[var(--fg-text)] tabular-nums">
                  {formatSpeed(layer.factor)}×
                </span>
              </li>
            );
          })}
        </ul>
      </figure>
    </div>
  );
}

function ViewSlider({ label, value, format, onChange }: {
  label: string;
  value: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <Field className="flex flex-col gap-0.5">
      <Slider
        value={value}
        onValueChange={(next) => onChange(next as number)}
        min={-VIEW_LIMIT}
        max={VIEW_LIMIT}
        step={1}
        format={format}
      >
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel>{label}</FieldLabel>
          <SliderValue className="font-mono text-xs text-[var(--fg-text)] tabular-nums" />
        </div>
        <SliderBar />
      </Slider>
    </Field>
  );
}
