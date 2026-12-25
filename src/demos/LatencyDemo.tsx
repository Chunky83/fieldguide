import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack } from "@ui-sdk/react/progress";
import { Ellipsis, LoaderCircle, Plane } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import {
  FLIGHTS,
  inSeconds,
  isRunning,
  judge,
  lookAt,
  narrate,
  silent,
  stretches,
  tellLane,
  type Flight,
  type Look,
  type Pick,
  type Search,
  type WaitSettings,
} from "@/lib/waiting";
import { cn } from "cn";
import "./LatencyDemo.css";

type Side = "silent" | "yours";
const SIDES: readonly { side: Side; title: string; rule: string }[] = [
  { side: "silent", title: "Says nothing", rule: "Shows it all at the end." },
  { side: "yours", title: "Your version", rule: "Follows your settings." },
];

export default function LatencyDemo() {
  const { values } = useSandbox("perceived-latency");
  const [search, setSearch] = useState<Search | null>(null);
  const [picks, setPicks] = useState<Partial<Record<Side, string>>>({});
  const [pick, setPick] = useState<Pick | null>(null);
  const frame = useRef(0);

  const running = isRunning(search);
  const settingsOf = (side: Side): WaitSettings => (side === "silent" ? silent(values) : values);

  // A new setting is a new page: a search under the old one would no longer match what the chart says.
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      setSearch(null);
      setPicks({});
      setPick(null);
    },
    [values],
  );

  function start(side: Side) {
    if (running) {
      const { answers, sign } = settingsOf(side);
      if (!answers && sign === "Nothing") setSearch((last) => last && { ...last, again: true });
      return;
    }
    setPicks({});
    setPick(null);
    setSearch({ seconds: values.seconds, passed: 0, again: false });
    let began: number | undefined;
    const tick = (now: number) => {
      began ??= now;
      const passed = Math.min((now - began) / 1000, values.seconds);
      setSearch((last) => last && { ...last, passed });
      if (passed < values.seconds) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  const verdict = judge(values);

  return (
    <div className="@container flex flex-col gap-3">
      <div className="grid gap-3 @[22rem]:grid-cols-2">
        {SIDES.map(({ side, title, rule }) => (
          <SearchCard
            key={side}
            side={side}
            title={title}
            rule={rule}
            look={lookAt(settingsOf(side), search?.passed ?? null)}
            picked={picks[side] ?? null}
            onSearch={() => start(side)}
            onPick={({ id, airline }) => {
              setPicks({ ...picks, [side]: id });
              setPick({ airline, early: running && side === "yours" ? values.seconds - search.passed : 0 });
            }}
          />
        ))}
      </div>
      <p role="status" className="fg-note min-h-10 @[30rem]:min-h-5">
        {narrate(search, pick)}
      </p>
      <Chart settings={values} passed={running ? search.passed : null} />
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </div>
  );
}

interface SearchCardProps {
  side: Side;
  title: string;
  rule: string;
  look: Look;
  picked: string | null;
  onSearch: () => void;
  onPick: (flight: Flight) => void;
}

function SearchCard({ side, title, rule, look, picked, onSearch, onPick }: SearchCardProps) {
  const { busy, sign, answered, flights } = look;
  const all = flights.length === FLIGHTS.length;
  const gray = sign === "Skeleton" ? FLIGHTS.slice(flights.length) : [];

  return (
    <section
      aria-label={title}
      data-testid={`latency-${side}`}
      className="@container flex min-w-0 flex-col rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-2.5 @[28rem]:p-3"
    >
      <h4 className="fg-label">{title}</h4>
      <p className="fg-note">{rule}</p>
      <div className="mt-3 rounded-lg bg-[var(--fg-fill)] px-2 py-2 @[13rem]:px-3">
        <p className="text-sm font-medium text-[var(--fg-text)]">Lisbon to Oslo</p>
        <p className="fg-note">Friday 12 June, 1 adult</p>
      </div>
      <Button
        aria-busy={busy || undefined}
        // The browser would answer the press by itself, and this is about what the page says.
        className={cn("mt-2 h-10 active:translate-y-0!", busy && "bg-[var(--fg-track)]! text-[var(--fg-text)]!")}
        onClick={onSearch}
      >
        {busy ? "Searching…" : "Search flights"}
      </Button>

      <div className="mt-2 flex h-9 flex-col justify-center">
        {sign === "Spinner" && (
          <p className="fg-note flex items-center gap-2">
            <LoaderCircle aria-hidden className="size-4 animate-spin motion-reduce:hidden" />
            <Ellipsis aria-hidden className="hidden size-4 motion-reduce:block" />
            Looking for flights
          </p>
        )}
        {sign === "Progress bar" && (
          <Progress value={answered} max={FLIGHTS.length} className="flex flex-col gap-1.5">
            <ProgressLabel className="fg-note tabular-nums">
              {answered} of {FLIGHTS.length} airlines answered
            </ProgressLabel>
            <ProgressTrack className="h-1.5 overflow-hidden rounded-full bg-[var(--fg-track)]">
              <ProgressIndicator className="h-full rounded-full bg-[var(--fg-accent-fill)] transition-[width] duration-300 motion-reduce:transition-none" />
            </ProgressTrack>
          </Progress>
        )}
        {all && <p className="fg-note">{FLIGHTS.length} flights found</p>}
      </div>

      <ul className="flex h-52 flex-col">
        {flights.length + gray.length === 0 && (
          <li className="fg-note flex h-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--fg-border-strong)] px-2 text-center">
            <Plane aria-hidden className="size-5" />
            Your flights show up here
          </li>
        )}
        {flights.map((flight) => (
          <FlightRow key={flight.id} flight={flight} picked={picked === flight.id} onPick={() => onPick(flight)} />
        ))}
        {gray.map(({ id }) => (
          <li key={id} aria-hidden className="flex h-13 items-center gap-3 border-t border-[var(--fg-border)]">
            <div className="flex flex-1 animate-pulse flex-col gap-1.5 motion-reduce:animate-none">
              <span className="h-3.5 w-2/3 rounded bg-[var(--fg-well)]" />
              <span className="h-3 w-1/2 rounded bg-[var(--fg-well)]" />
            </div>
            <span className="h-6 w-14 animate-pulse rounded bg-[var(--fg-well)] motion-reduce:animate-none @[13rem]:w-20" />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface FlightRowProps {
  flight: Flight;
  picked: boolean;
  onPick: () => void;
}

function FlightRow({ flight: { airline, leaves, arrives, price }, picked, onPick }: FlightRowProps) {
  return (
    <li className="flex h-13 items-center gap-1 border-t border-[var(--fg-border)] @[13rem]:gap-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--fg-text)]">{airline}</p>
        <p className="fg-note text-nowrap! tabular-nums">
          {leaves} to {arrives}
        </p>
      </div>
      <div className="flex flex-col items-end @[13rem]:flex-row @[13rem]:items-center @[13rem]:gap-2">
        <span className="text-sm font-semibold text-[var(--fg-text)] tabular-nums">€{price}</span>
        <Button
          variant={picked ? "default" : "outline"}
          size="xs"
          aria-pressed={picked}
          aria-label={`Pick ${airline}, €${price}`}
          className={cn("w-14", !picked && "border-[var(--fg-edge)]")}
          onClick={onPick}
        >
          {picked ? "Picked" : "Pick"}
        </Button>
      </div>
    </li>
  );
}

// The two waits worth knowing.
const LIMITS = [
  { time: 1, text: "flow breaks" },
  { time: 10, text: "people drift off" },
];

function Chart({ settings, passed }: { settings: WaitSettings; passed: number | null }) {
  const { seconds, sign } = settings;
  const keys = [
    { look: "blank", text: "nothing new" },
    ...(sign === "Nothing" ? [] : [{ look: "sign", text: sign.toLowerCase() }]),
    { look: "flights", text: "flights" },
  ];
  const at = (time: number) => `${(time / seconds) * 100}%`;
  const marks = LIMITS.filter(({ time }) => time < seconds * 0.9);

  return (
    <figure className="latency-chart flex flex-col gap-2 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3">
      <figcaption className="fg-note flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span className="font-semibold text-[var(--fg-text)]">What shows during the wait</span>
        <span className="flex flex-wrap items-center gap-x-3">
          {keys.map(({ look, text }) => (
            <span key={look} className="inline-flex items-center gap-1.5">
              <span aria-hidden data-look={look} className="h-2.5 w-4 rounded-[3px]" />
              {text}
            </span>
          ))}
        </span>
      </figcaption>
      <div className="relative flex flex-col gap-2 text-xs leading-4 text-[var(--fg-secondary)] tabular-nums">
        {SIDES.map(({ side, title }) => {
          const own = side === "silent" ? silent(settings) : settings;
          return (
            <div key={side}>
              <p className="font-medium text-[var(--fg-text)]">{title}</p>
              <div className="relative mt-0.5 flex h-5 gap-px">
                {stretches(own).map(({ look, from, to, flights }) => (
                  <span
                    key={from}
                    data-look={look}
                    data-flights={flights}
                    className="flex h-full items-center justify-center rounded-[3px] font-medium"
                    style={{ flex: `${to - from} 0 0` }}
                  >
                    {flights > 0 && flights}
                  </span>
                ))}
                {passed !== null && (
                  <span
                    aria-hidden
                    className="absolute -inset-y-0.5 w-0.5 -translate-x-1/2 bg-[var(--fg-text)] motion-reduce:hidden"
                    style={{ left: at(passed) }}
                  />
                )}
              </div>
              <p className="mt-0.5">{tellLane(own)}</p>
            </div>
          );
        })}
        <div className="relative h-4 border-t border-[var(--fg-border-strong)]">
          <span className="absolute top-0.5 left-0">0 s</span>
          {marks.map(({ time, text }) => (
            <span
              key={time}
              className={cn(
                "absolute top-0 border-[var(--fg-border-strong)] pt-0.5 whitespace-nowrap",
                time > seconds / 2 ? "-translate-x-full border-r pr-1" : "border-l pl-1",
              )}
              style={{ left: at(time) }}
            >
              {time} s, {text}
            </span>
          ))}
          <span className="absolute top-0.5 right-0">{inSeconds(seconds)}</span>
        </div>
      </div>
    </figure>
  );
}
