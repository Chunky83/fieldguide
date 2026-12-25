import { Rating, RatingItem } from "@ui-sdk/react/rating";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { Check, ChevronDown, ChevronRight, Minus, Phone, Plus, Star } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { usePopupInSight } from "@/hooks/usePopupInSight";
import { GUESTS, REVIEWS, TIMES } from "@/lib/degradation";
import { cn } from "cn";

const ADDRESS = "14 Harbor Street";
const PHONE = "01 555 0143";

export function Booking() {
  const [guests, setGuests] = useState<string>(GUESTS[1]);
  const [time, setTime] = useState<string>(TIMES[1]);
  const [booked, setBooked] = useState(false);
  const { open, setOpen, button } = usePopupInSight();

  return (
    <>
      <h5 className="fg-label">Book a table tonight</h5>
      <Select
        value={guests}
        onValueChange={(next) => {
          if (next === null) return;
          setGuests(String(next));
          setBooked(false);
        }}
        open={open}
        onOpenChange={setOpen}
      >
        <SelectLabel className="sr-only">Guests</SelectLabel>
        <SelectTrigger
          ref={button}
          className={cn(
            "mt-2 flex h-9 w-full cursor-pointer items-center justify-between rounded-md border border-[var(--fg-edge)]",
            "bg-[var(--fg-surface)] px-2.5 text-sm text-[var(--fg-text)] outline-none hover:bg-[var(--fg-fill)]",
            "focus-visible:ring-3 focus-visible:ring-ring/60",
          )}
        >
          <SelectValue />
          <ChevronDown aria-hidden className="size-4 text-[var(--fg-secondary)]" />
        </SelectTrigger>
        <SelectContent
          className={cn(
            "w-(--select-trigger-width) rounded-lg border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-1",
            "text-sm text-[var(--fg-text)] shadow-lg",
          )}
        >
          {GUESTS.map((choice) => (
            <SelectItem
              key={choice}
              value={choice}
              className={cn(
                "flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2 outline-none",
                "data-highlighted:bg-[var(--fg-hero)]",
              )}
            >
              {choice}
              <SelectItemIndicator>
                <Check aria-hidden className="size-4" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <SegmentedControl
        aria-label="Time"
        value={time}
        onValueChange={(next) => {
          setTime(String(next));
          setBooked(false);
        }}
        className="mt-2 grid grid-cols-2 gap-1.5 @[28rem]:grid-cols-4"
      >
        {TIMES.map((choice) => (
          <SegmentedControlItem
            key={choice}
            value={choice}
            className={cn(
              "h-8 cursor-pointer rounded-md border border-[var(--fg-edge)] text-[0.8125rem] text-[var(--fg-text)]",
              "tabular-nums outline-none hover:bg-[var(--fg-fill)] focus-visible:ring-3 focus-visible:ring-ring/60",
              "data-checked:border-[var(--fg-accent)] data-checked:bg-[var(--fg-hero)] data-checked:font-medium",
            )}
          >
            {choice}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <Button className="mt-2 h-9 w-full" onClick={() => setBooked(true)}>
        Book a table
      </Button>
      <p
        role="status"
        className="mt-2 flex min-h-10 items-center gap-1.5 text-[0.8125rem] text-[var(--fg-ok)] @[28rem]:min-h-5"
      >
        {booked && (
          <>
            <Check aria-hidden className="size-4 shrink-0" />
            Booked: {guests} at {time}
          </>
        )}
      </p>
    </>
  );
}

export function PhoneBooking() {
  return (
    <>
      <h5 className="fg-label">Book by phone tonight</h5>
      <p className="fg-note mt-1">Booking online does not work right now. We answer until 22:00.</p>
      <p className="mt-3 flex items-center gap-2 text-lg font-semibold whitespace-nowrap text-[var(--fg-text)] tabular-nums @[28rem]:text-xl">
        <Phone aria-hidden className="size-5 text-[var(--fg-secondary)]" />
        {PHONE}
      </p>
      <CopyButton label="Copy the number" text={PHONE} variant="outline" className="mt-3 border-[var(--fg-edge)]" />
    </>
  );
}

const ZOOMS = [1, 1.6, 2.5];

export function StreetMap() {
  const [level, setLevel] = useState(0);
  const zoom = ZOOMS[level];
  const zooms = [
    { label: "Zoom in", icon: Plus, to: level + 1 },
    { label: "Zoom out", icon: Minus, to: level - 1 },
  ];
  return (
    <div className="absolute inset-0">
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Map with a pin at ${ADDRESS}, next to the ferry stop`}
        className="block size-full"
      >
        <rect width="320" height="180" fill="var(--map-land)" />
        <g
          className="transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translate(168px, 92px) scale(${zoom}) translate(-168px, -92px)` }}
        >
          <path d="M-60 -60H380V34Q300 22 236 46T96 58T-60 40Z" fill="var(--map-water)" />
          <path d="M20 118h62v54H20zM238 104h60v44h-60z" fill="var(--map-park)" />
          <g fill="none" stroke="var(--map-street)" strokeLinecap="round" strokeLinejoin="round">
            <path d="M-60 66Q40 82 118 78T246 68T380 50" strokeWidth="11" />
            <path d="M-60 142Q80 150 180 138T380 150" strokeWidth="9" />
            <path d="M100 79L92 240M206 73L214 240M150 78L156 141M262 66L278 146M46 78L40 240" strokeWidth="6" />
          </g>
          <path d="M150 74V40" stroke="var(--map-pier)" strokeWidth="6" />
          <g className="map-words">
            <text x="112" y="24">Harbor</text>
            <text x="33" y="148">Old park</text>
            <text x="137" y="36">Ferry</text>
          </g>
          <g transform={`translate(168 92) scale(${1 / zoom})`}>
            <path d="M0 0C-4 -9 -13 -14 -13 -24A13 13 0 0 1 13 -24C13 -14 4 -9 0 0Z" fill="var(--map-pin)" />
            <circle cy="-24" r="5" fill="#ffffff" />
          </g>
        </g>
      </svg>
      <div className="absolute top-2 right-2 flex flex-col gap-1">
        {zooms.map(({ label, icon: Icon, to }) => (
          <Button
            key={label}
            variant="outline"
            size="icon-sm"
            aria-label={label}
            disabled={to < 0 || to >= ZOOMS.length}
            className="border-[var(--fg-edge)] bg-[var(--fg-surface)]! opacity-100!"
            onClick={() => setLevel(to)}
          >
            <Icon aria-hidden />
          </Button>
        ))}
      </div>
      <p className="absolute bottom-2 left-2 rounded-md bg-[var(--fg-surface)] px-2 py-0.5 text-xs text-[var(--fg-text)] shadow-sm">
        {ADDRESS}
      </p>
    </div>
  );
}

export function Address() {
  return (
    <div className="p-3 @[28rem]:p-4">
      <p className="fg-note">The map does not load right now.</p>
      <p className="mt-1 text-lg font-semibold text-[var(--fg-text)]">{ADDRESS}</p>
      <p className="mt-0.5 text-sm text-[var(--fg-text)]">Two minutes on foot from the ferry, the blue door.</p>
      <div className="mt-3">
        <CopyButton label="Copy the address" text={ADDRESS} variant="outline" className="border-[var(--fg-edge)]" />
      </div>
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <Rating
      value={value}
      readOnly
      getValueLabel={(score, max) => `${score} of ${max} stars`}
      className="inline-flex gap-0.5"
    >
      <RatingItem className="relative size-4">
        <Star aria-hidden className="size-4 fill-[var(--fg-track)] stroke-none" />
        <span aria-hidden className="absolute inset-0 overflow-hidden" style={{ width: "calc(var(--rating-fill) * 100%)" }}>
          <Star className="size-4 fill-[var(--fg-amber)] stroke-none" />
        </span>
      </RatingItem>
    </Rating>
  );
}

export function Reviews() {
  const [at, setAt] = useState(0);
  const { who, stars, text } = REVIEWS[at];
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-2 text-sm text-[var(--fg-text)]">
        <span className="text-xl font-semibold tabular-nums">4.6</span>
        <Stars value={4.6} />
        <span className="fg-note text-nowrap!">218 reviews</span>
      </div>
      <blockquote aria-live="polite" className="mt-3 text-sm text-[var(--fg-text)]">
        <p className="min-h-20 @[28rem]:min-h-15">{text}</p>
        <footer className="fg-note mt-1">
          {who}, {stars} of 5 stars
        </footer>
      </blockquote>
      <Button
        variant="outline"
        size="sm"
        className="mt-auto self-start border-[var(--fg-edge)]"
        onClick={() => setAt((at + 1) % REVIEWS.length)}
      >
        Next review
        <ChevronRight aria-hidden />
      </Button>
    </div>
  );
}

export function SavedScore() {
  return (
    <div>
      <p className="fg-note">The reviews do not load right now.</p>
      <p className="mt-1 text-lg font-semibold text-[var(--fg-text)] tabular-nums">4.6 of 5 stars</p>
      <p className="mt-0.5 text-sm text-[var(--fg-text)]">From 218 guests, as saved on 3 June.</p>
    </div>
  );
}

// Seen from above: grilled fish on a plate, by the window.
export function Photo() {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Grilled sea bass with lemon and herbs on a white plate"
      className="absolute inset-0 size-full"
    >
      <rect width="320" height="200" fill="#2f6470" />
      <path d="M0 0H320V200H0Z" fill="#3a7380" />
      <path d="M0 48H320M0 98H320M0 148H320" stroke="#2f6470" strokeWidth="3" />
      <path d="M0 0H120L20 200H0Z" fill="#ffffff" opacity="0.08" />
      <ellipse cx="164" cy="112" rx="100" ry="82" fill="#1d4650" opacity="0.5" />
      <circle cx="160" cy="102" r="82" fill="#fbf7ee" />
      <circle cx="160" cy="102" r="62" fill="#f1e9da" />
      <circle cx="160" cy="102" r="58" fill="#fbf7ee" />
      <g transform="rotate(-18 160 102)">
        <path d="M100 102Q134 70 186 84Q204 90 212 101L236 84Q232 102 238 122L212 107Q200 122 176 126Q130 132 100 102Z" fill="#b98554" />
        <path d="M100 102Q134 76 186 88Q204 94 212 101Q196 100 180 102T138 104T100 102Z" fill="#d6a56f" />
        <path d="M136 84L128 118M154 81L147 124M172 82L166 125M190 87L186 121" stroke="#7c4f2c" strokeWidth="4" strokeLinecap="round" />
        <circle cx="114" cy="99" r="3" fill="#3b2415" />
      </g>
      {[[122, 138], [148, 150]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="15" fill="#f2c230" />
          <circle r="12" fill="#fbe07a" />
          <path d="M0 -11V11M-10 -5L10 5M-10 5L10 -5" stroke="#f2c230" strokeWidth="2" />
        </g>
      ))}
      <path d="M186 142q10 -14 24 -10q-6 14 -24 10ZM196 152q14 -8 24 2q-12 10 -24 -2ZM178 58q-4 -14 8 -20q8 12 -8 20ZM190 62q4 -12 18 -10q-4 12 -18 10Z" fill="#5f8f4c" />
      <g stroke="#d9e1e3" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M52 60V150M44 40V56Q44 64 52 64T60 56V40M52 40V60" strokeWidth="4" />
        <path d="M268 88V150" />
        <path d="M268 40Q280 60 268 88Z" fill="#d9e1e3" />
      </g>
      <circle cx="292" cy="26" r="26" fill="#cfe5ea" opacity="0.55" />
      <circle cx="292" cy="26" r="18" fill="#f4e3a6" opacity="0.8" />
    </svg>
  );
}

export function PhotoWords() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center bg-[var(--fg-fill)] p-3 @[28rem]:p-4">
      <p className="text-base font-medium text-pretty text-[var(--fg-text)]">
        Grilled sea bass with lemon and herbs, at a small table by the harbor window.
      </p>
      <p className="fg-note mt-1">The photo does not load right now.</p>
    </div>
  );
}
