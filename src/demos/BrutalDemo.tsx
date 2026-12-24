import { Button } from "@ui-sdk/react/button";
import { Input } from "@ui-sdk/react/input";
import { Check } from "lucide-react";
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { BRUTAL_CARD, BRUTAL_HINT, BRUTAL_INK, BRUTAL_PALETTES, brutalNote, hardShadow } from "@/lib/brutal";

const EDGE = "border-(length:--edge) border-solid border-(--ink) rounded-(--corner)";
const RING = "outline-[#1d4ed8] outline-offset-3";
const FACE =
  `${EDGE} ${RING} shadow-(--hard) transition-[translate,box-shadow] duration-75 motion-reduce:transition-none ` +
  "group-focus-visible:outline-3 group-focus-visible:outline-solid " +
  "group-data-held:[translate:var(--offset)] group-data-held:shadow-none";

function Press({
  fill,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "className" | "children"> & { fill: string; children: ReactNode }) {
  const [held, setHeld] = useState(false);
  const release = () => setHeld(false);
  // Only the face moves. If the button itself moved, a press near its edge would miss it on release.
  return (
    <Button
      {...props}
      data-held={held || undefined}
      onPointerDown={(event) => event.button === 0 && setHeld(true)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(event) => (event.key === " " || event.key === "Enter") && setHeld(true)}
      onKeyUp={release}
      onBlur={release}
      className="group flex h-11 grow cursor-pointer text-sm font-extrabold whitespace-nowrap outline-none"
    >
      <span
        data-face
        className={`${FACE} flex grow items-center justify-center px-3`}
        style={{ background: fill }}
      >
        {children}
      </span>
    </Button>
  );
}

function Pose({ name, pressed, fill, note }: { name: string; pressed?: boolean; fill: string; note: string }) {
  return (
    <figure className="flex flex-col items-start gap-5">
      <span aria-hidden className="relative block h-9 w-18">
        {pressed && <span className="absolute inset-0 rounded-(--corner) border-2 border-dashed border-(--ink)" />}
        <span
          data-pose={pressed ? "pressed" : "rest"}
          className={`${EDGE} absolute inset-0 shadow-(--hard) data-[pose=pressed]:[translate:var(--offset)]
            data-[pose=pressed]:shadow-none`}
          style={{ background: fill }}
        />
      </span>
      <figcaption className="text-xs leading-4">
        <span className="block font-extrabold">{name}</span>
        {note}
      </figcaption>
    </figure>
  );
}

export default function BrutalDemo() {
  const { border, offset, radius, palette, tilt } = useSandbox("neo-brutalism").values;
  const { back, main, extra } = BRUTAL_PALETTES[palette];
  const [state, setState] = useState<"joined" | "sample">();
  const joined = state === "joined";

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="brutal-poster"
        className="@container flex flex-wrap items-center justify-center gap-x-10 gap-y-5 overflow-hidden rounded-xl
          border border-[var(--fg-border-strong)] px-5 py-7"
        style={
          {
            background: back.color,
            color: BRUTAL_INK,
            "--ink": BRUTAL_INK,
            "--edge": `${border}px`,
            "--corner": `${radius}px`,
            "--offset": `${offset}px ${offset}px`,
            "--hard": hardShadow(offset),
          } as CSSProperties
        }
      >
        <form
          data-testid="brutal-card"
          className={`${EDGE} relative flex w-full max-w-80 flex-col gap-3 p-4 shadow-(--hard) sm:px-5`}
          style={{ background: BRUTAL_CARD }}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setState("joined");
          }}
        >
          <span
            data-testid="brutal-sticker"
            data-tilted={tilt || undefined}
            className={`${EDGE} absolute -top-4 -right-2 px-2.5 py-1 text-xs font-extrabold shadow-(--hard)
              data-tilted:rotate-7`}
            style={{ background: extra.color }}
          >
            No. 1 is free
          </span>
          <p className="mt-1 text-2xl leading-7 font-extrabold tracking-tight">Join the zine club</p>
          <p role="status" className="flex min-h-10 items-center text-sm leading-5 font-medium">
            {joined ? (
              <span className="flex items-center gap-2 font-extrabold">
                <span
                  aria-hidden
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-(--ink)"
                  style={{ background: extra.color }}
                >
                  <Check className="size-4" strokeWidth={3.5} />
                </span>
                You’re in. Issue 1 is on its way.
              </span>
            ) : state === "sample" ? (
              "Issue 7: fold a tiny book from one sheet of paper."
            ) : (
              "A small printed booklet in your mailbox each month."
            )}
          </p>
          <Input
            aria-label="Email address"
            type="email"
            autoComplete="off"
            placeholder="you@example.com"
            className={`${EDGE} ${RING} h-11 w-full min-w-0 px-3 text-sm font-medium shadow-(--hard)
              placeholder:text-(--hint) focus-visible:outline-3 focus-visible:outline-solid`}
            style={{ background: "#ffffff", "--hint": BRUTAL_HINT } as CSSProperties}
          />
          <div className="mt-1 flex flex-wrap gap-4">
            <Press type="submit" data-testid="brutal-join" fill={main.color}>
              {joined ? "Signed up" : "Sign me up"}
            </Press>
            <Press
              type="button"
              data-testid="brutal-sample"
              onClick={() => setState(state === "sample" ? undefined : "sample")}
              fill="#ffffff"
            >
              {state === "sample" ? "Hide sample" : "See a sample"}
            </Press>
          </div>
        </form>
        <div className="flex gap-7 @lg:flex-col">
          <Pose name="At rest" fill={main.color} note={offset ? `${offset}px shadow` : "No shadow"} />
          <Pose name="Pressed" pressed fill={main.color} note={offset ? `Moved ${offset}px` : "Cannot move"} />
        </div>
      </div>
      <p className="fg-note">{brutalNote(border, offset)}</p>
    </div>
  );
}
