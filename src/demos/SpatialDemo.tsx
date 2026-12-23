import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const SCREENS = ["Browse", "Detail", "Edit"] as const;

const PHOTOS = [
  { name: "Lake", paint: "linear-gradient(#bae6fd 45%, #0369a1 45%)" },
  { name: "Dunes", paint: "linear-gradient(165deg, #fde68a 55%, #d97706 55%)" },
  { name: "Forest", paint: "linear-gradient(20deg, #166534 50%, #bbf7d0 50%)" },
  { name: "Dusk", paint: "linear-gradient(#4c1d95, #f472b6 70%, #312e81 70%)" },
  { name: "Snow", paint: "linear-gradient(200deg, #93c5fd 50%, #f8fafc 50%)" },
  { name: "Canyon", paint: "linear-gradient(150deg, #7dd3fc 40%, #c2410c 40%)" },
];

const ENTRANCES = {
  Front: { x: "0%", y: 0, scale: 1.3, opacity: 0 },
  Right: { x: "140%", y: 0, scale: 1, opacity: 1 },
  Below: { x: "0%", y: 300, scale: 1, opacity: 1 },
};
const IN_PLACE = { x: "0%", y: 0, scale: 1, opacity: 1 };
const SPRING = { type: "spring", stiffness: 260, damping: 28 } as const;

export default function SpatialDemo() {
  const { depth, lift, entry } = useSandbox("spatial-flow").values;
  const [index, setIndex] = useState(1);
  const [photo, setPhoto] = useState(PHOTOS[1]);
  const away = ENTRANCES[entry];
  const flat = depth === 0 && lift === 0;
  const sheet = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const opened = useRef(false);

  // For buttons inside the stack. They leave with their layer, so focus moves to the new one.
  function open(layer: number) {
    follow.current = true;
    setIndex(layer);
  }

  useEffect(() => {
    opened.current = true;
  }, []);

  useEffect(() => {
    if (follow.current) sheet.current?.focus({ preventScroll: true });
    follow.current = false;
  }, [index]);

  const contents: Record<(typeof SCREENS)[number], ReactNode> = {
    Browse: (
      <div className="grid flex-1 grid-cols-3 gap-2">
        {PHOTOS.map((item) => (
          <button
            key={item.name}
            type="button"
            aria-label={`Open ${item.name}`}
            onClick={() => {
              setPhoto(item);
              open(1);
            }}
            className={cn(
              "cursor-pointer rounded-md outline-none hover:brightness-105 focus-visible:ring-3 focus-visible:ring-ring",
              item === photo && "ring-2 ring-[var(--fg-accent)] ring-offset-2 ring-offset-[var(--fg-surface)]",
            )}
            style={{ background: item.paint }}
          />
        ))}
      </div>
    ),
    Detail: (
      <div className="relative flex-1 rounded-md" style={{ background: photo.paint }}>
        <Button size="sm" className="absolute right-2 bottom-2" onClick={() => open(2)}>
          <Pencil aria-hidden />
          Edit
        </Button>
      </div>
    ),
    Edit: (
      <div className="flex flex-1 gap-3">
        <div className="w-1/2 rounded-md" style={{ background: photo.paint }} />
        <div aria-hidden className="flex flex-1 flex-col justify-center gap-4">
          {[70, 45, 82].map((amount) => (
            <span key={amount} className="block h-1.5 rounded-full bg-[var(--fg-track)]">
              <span className="block h-full rounded-full bg-[var(--fg-accent)]" style={{ width: `${amount}%` }} />
            </span>
          ))}
        </div>
      </div>
    ),
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[17.5rem] overflow-hidden rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-well)]">
        <AnimatePresence>
          {SCREENS.slice(0, index + 1).map((name, i) => {
            const behind = index - i;
            const title = name === "Browse" ? name : `${name}: ${photo.name}`;
            return (
              <motion.div
                key={name}
                data-testid={`spatial-layer-${name}`}
                initial={false}
                animate={{ y: -lift * behind, scale: 1 - (depth / 100) * behind }}
                transition={SPRING}
                className="absolute inset-x-[14%] top-14 h-[10.25rem] origin-top"
              >
                {/* The key replays the entrance when you pick another one. */}
                <motion.div
                  key={entry}
                  initial={opened.current && behind === 0 && away}
                  animate={IN_PLACE}
                  exit={away}
                  transition={SPRING}
                  className="h-full origin-top"
                >
                  <div
                    ref={behind === 0 ? sheet : undefined}
                    role="group"
                    aria-label={title}
                    tabIndex={-1}
                    inert={behind > 0}
                    className="flex h-full flex-col gap-2.5 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-3.5 shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <p aria-hidden className="text-sm font-semibold text-[var(--fg-text)]">
                      {title}
                    </p>
                    {contents[name]}
                  </div>
                </motion.div>
                {behind > 0 && (
                  <button
                    type="button"
                    aria-label={`Back to ${name}`}
                    onClick={() => open(i)}
                    className="absolute inset-0 cursor-pointer rounded-xl bg-black/10 outline-none hover:bg-black/5 focus-visible:ring-3 focus-visible:ring-ring"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div className="absolute inset-x-3 bottom-3 flex justify-between">
          <Button variant="outline" size="sm" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            <ArrowLeft aria-hidden />
            Back
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={index === SCREENS.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            Forward
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>
      <Verdict ok={!flat}>
        {flat
          ? "Older screens vanish behind the new one, so nothing shows where Back will take you. Add some shrink or lift."
          : index === 0
            ? "You are on Browse, the first layer. Pick a photo to go one layer deeper."
            : `You are on ${SCREENS[index]}. ${index === 1 ? "Browse waits" : "Detail and Browse wait"} behind it, so you can see where Back leads. Click a screen in the back to return to it.`}
      </Verdict>
    </div>
  );
}
