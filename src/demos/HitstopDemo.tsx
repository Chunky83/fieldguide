import { useReducedMotion } from "motion/react";
import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { HitstopScene } from "@/demos/HitstopScene";
import {
  advance,
  CALM,
  inFrames,
  isOver,
  judge,
  meterPercent,
  METER_FRAMES,
  playhead,
  press,
  stillOf,
  SWINGS,
  tellHit,
  type Fight,
  type HitKind,
  type HitSettings,
} from "@/lib/hitstop";
import "./HitstopDemo.css";

const SPEED = { "Slow motion": 0.25, "Full speed": 1 };
const HITS: readonly { kind: HitKind; name: string }[] = [
  { kind: "light", name: "Light hit" },
  { kind: "heavy", name: "Heavy hit" },
];
const INTRO = "Press a button to swing the mallet. Press again while it swings, and the next hit follows.";

export default function HitstopDemo() {
  const { values } = useSandbox("hitstop");
  const calm = useReducedMotion() ?? false;
  const [fight, setFight] = useState(CALM);
  const now = useRef(CALM);
  const frame = useRef(0);
  const settings = useRef(values);
  settings.current = values;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const hit = useCallback((kind: HitKind) => {
    now.current = press(now.current, kind);
    if (frame.current) return;
    let last = performance.now();
    const tick = (time: number) => {
      const passed = Math.min(Math.max(time - last, 0), 50) * SPEED[settings.current.speed];
      last = time;
      now.current = advance(now.current, passed, settings.current);
      setFight(now.current);
      frame.current = isOver(now.current) ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  const verdict = judge(values);

  return (
    <div className="flex flex-col gap-3" data-testid="hitstop-demo" data-hits={fight.hits}>
      <div className="overflow-hidden rounded-xl border border-[var(--fg-border-strong)]">
        <HitstopScene
          fight={calm ? stillOf(fight) : fight}
          shiver={values.shiver && !calm}
          label="A training yard. A fighter with a mallet stands in front of a straw dummy on a post."
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {HITS.map(({ kind, name }) => (
          <Button
            key={kind}
            variant={kind === "heavy" ? "default" : "outline"}
            className="h-14 touch-manipulation text-base select-none"
            // On the press and not on the release, as in a game.
            onPointerDown={(event) => {
              if (event.button === 0) hit(kind);
            }}
            onClick={(event) => {
              if (event.detail === 0) hit(kind);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <p role="status" className="fg-note min-h-8 sm:min-h-4">
        {/* New with each hit, so that a screen reader says the same words again. */}
        <span key={fight.hits}>{fight.last ? tellHit(fight.last) : INTRO}</span>
      </p>
      <Meter settings={values} fight={fight} calm={calm} />
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </div>
  );
}

interface MeterProps {
  settings: HitSettings;
  fight: Fight;
  calm: boolean;
}

function Meter({ settings, fight, calm }: MeterProps) {
  const still = settings.who === "Whole picture";
  const around =
    settings.light + settings.heavy === 0
      ? "it stays wavy, because nothing ever stops."
      : still
        ? "it goes flat while they stand still too."
        : "it stays wavy, because they move on during the stop.";
  const at = calm ? null : playhead(fight);
  const keys = [
    { part: "swing", text: "swing" },
    { part: "stop", text: settings.shiver ? "stands still and shakes" : "stands still" },
    { part: "after", text: "flies back" },
  ];

  return (
    <figure className="flex flex-col gap-3 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3">
      <figcaption className="fg-note flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-semibold text-[var(--fg-text)]">Frame meter</span>
        <span className="flex flex-wrap items-center gap-x-3">
          {keys.map(({ part, text }) => (
            <span key={part} className="inline-flex items-center gap-1.5">
              <span aria-hidden data-part={part} className="h-2.5 w-4 rounded-[3px]" />
              {text}
            </span>
          ))}
        </span>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 text-xs leading-4 text-[var(--fg-secondary)] tabular-nums">
        {HITS.map(({ kind, name }) => {
          const stop = settings[kind];
          const from = meterPercent(-SWINGS[kind].contact);
          const lands = meterPercent(0);
          const goes = meterPercent(stop);
          return (
            <Fragment key={kind}>
              <p>
                <span className="block font-medium text-[var(--fg-text)]">{name}</span>
                {stop === 0 ? "no stop" : `${stop} ms, ${inFrames(stop)}`}
              </p>
              <div>
                <div className="hitstop-meter relative h-6" style={{ "--frames": METER_FRAMES } as CSSProperties}>
                  <span data-part="swing" style={{ left: `${from}%`, width: `${lands - from}%` }} />
                  <span
                    data-part="stop"
                    data-shiver={settings.shiver}
                    style={{ left: `${lands}%`, width: `${goes - lands}%` }}
                  />
                  <span data-part="after" style={{ left: `${goes}%`, right: 0 }} />
                  {at !== null && fight.swing?.kind === kind && (
                    <span aria-hidden className="hitstop-now" style={{ left: `${at}%` }} />
                  )}
                </div>
                <Rest from={from} lands={lands} goes={goes} still={still} />
              </div>
            </Fragment>
          );
        })}
      </div>
      <p className="fg-note">
        One box is one frame, 60 of them make a second. The line below is the rest of the picture, such as flags and
        sparks: {around}
      </p>
    </figure>
  );
}

interface RestProps {
  from: number;
  lands: number;
  goes: number;
  still: boolean;
}

function Rest({ from, lands, goes, still }: RestProps) {
  if (!still || goes === lands) {
    return (
      <div aria-hidden className="relative mt-1 h-2">
        <span className="hitstop-wave" style={{ left: `${from}%`, right: 0 }} />
      </div>
    );
  }
  return (
    <div aria-hidden className="relative mt-1 h-2">
      <span className="hitstop-wave" style={{ left: `${from}%`, width: `${lands - from}%` }} />
      <span className="hitstop-flat" style={{ left: `${lands}%`, width: `${goes - lands}%` }} />
      <span className="hitstop-wave" style={{ left: `${goes}%`, right: 0 }} />
    </div>
  );
}
