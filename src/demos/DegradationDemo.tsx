import { CircleAlert } from "lucide-react";
import type { ComponentType } from "react";
import { StatusIcon, Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import {
  Address,
  Booking,
  PhoneBooking,
  Photo,
  PhotoWords,
  Reviews,
  SavedScore,
  StreetMap,
} from "@/demos/DegradationParts";
import { brokenParts, judge, PARTS, stateOf, type Faults, type Part } from "@/lib/degradation";
import { cn } from "cn";
import "./DegradationDemo.css";

const TOP = "min-h-65 @[28rem]:min-h-52";
const BOTTOM = "min-h-58 @[28rem]:min-h-50";
const ROOM = "p-3 @[28rem]:p-4";
const PLACES: readonly { part: Part; label: string; full: ComponentType; simple: ComponentType; className: string }[] = [
  { part: "photo", label: "Photo", full: Photo, simple: PhotoWords, className: TOP },
  { part: "booking", label: "Booking", full: Booking, simple: PhoneBooking, className: cn(TOP, ROOM) },
  { part: "map", label: "Map", full: StreetMap, simple: Address, className: BOTTOM },
  { part: "reviews", label: "Reviews", full: Reviews, simple: SavedScore, className: cn(BOTTOM, ROOM) },
];

export default function DegradationDemo() {
  const faults = useSandbox("graceful-degradation").values;
  const verdict = judge(faults);
  const wiped = faults.plan === "Error page" && brokenParts(faults).length > 0;

  return (
    <div className="@container flex flex-col gap-3">
      <article
        aria-label="The restaurant’s web page"
        className="degradation-site overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)]"
      >
        {wiped ? (
          <div className="flex min-h-[36.5rem] flex-col items-center justify-center gap-1 p-6 text-center @[28rem]:min-h-[28.5rem]">
            <CircleAlert aria-hidden className="mb-2 size-8 text-[var(--fg-secondary)]" />
            <h4 className="text-lg font-semibold text-[var(--fg-text)]">Something went wrong</h4>
            <p className="fg-note">This page cannot be shown. Please try again later.</p>
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[var(--fg-border)] px-4 py-3">
              <h4 className="text-lg font-semibold tracking-tight text-[var(--fg-text)]">Saltwater Kitchen</h4>
              <p className="fg-note">Fish and bread by the harbor. Open tonight until 22:00.</p>
            </header>
            <div className="grid @[20rem]:grid-cols-2">
              {PLACES.map(({ part, label, full: Full, simple: Simple, className }) => {
                const state = stateOf(part, faults);
                return (
                  <section
                    key={part}
                    aria-label={label}
                    data-testid={`degradation-${part}`}
                    data-state={state}
                    className={cn("relative min-w-0 overflow-hidden", className)}
                  >
                    {state === "works" ? <Full /> : state === "simpler" ? <Simple /> : <Hole />}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </article>
      <Jobs faults={faults} />
      <Verdict ok={verdict.ok}>{verdict.text}</Verdict>
    </div>
  );
}

function Hole() {
  return (
    <div className="absolute inset-4 flex items-center justify-center rounded-md border border-dashed border-[var(--fg-control)]">
      <p className="fg-note">Error 503</p>
    </div>
  );
}

function Jobs({ faults }: { faults: Faults }) {
  return (
    <section
      aria-label="What a guest can still do"
      className="rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3"
    >
      <h4 className="fg-label">What a guest can still do</h4>
      <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-sm @[28rem]:grid-cols-2">
        {PARTS.map(({ part, job, full, simple }) => {
          const state = stateOf(part, faults);
          return (
            <li key={part} className="flex items-start gap-2">
              <StatusIcon ok={state !== "gone"} className="mt-0.5" />
              <span className={cn(state === "gone" && "text-[var(--fg-secondary)] line-through")}>
                {job}
                <span className="text-[var(--fg-secondary)]">
                  {state === "works" ? ` ${full}` : state === "simpler" ? ` ${simple}` : ""}
                </span>
              </span>
              {state === "gone" && <span className="sr-only">, not possible</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
