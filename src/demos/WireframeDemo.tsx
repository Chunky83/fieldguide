import { useState, type ReactNode } from "react";
import { useSandbox } from "@/components/sandbox/SandboxProvider";
import {
  leadBlock,
  WIREFRAME_SCREENS,
  WIREFRAME_VIEW,
  type Block,
  type BlockKind,
} from "@/lib/wireframe";
import { cn } from "cn";

const { width: WIDTH, height: HEIGHT } = WIREFRAME_VIEW;
const INK = "#1f2937";
const GRAY = "#5b6370";
const LINE = "#c3c8d0";
const PALE = "#eceef1";
const ACCENT = "#2563eb";
const TREND = [0.25, 0.42, 0.35, 0.6, 0.5, 0.76, 0.92];

const LESSONS = {
  "Lo-fi": "Boxes and lines only. It asks one thing: is everything here, and in the right place?",
  "Mid-fi": "Real labels, still no color. It asks: does each part say the right thing?",
  "Hi-fi":
    "This is how it ships. Moving things around costs the most now, so settle the layout in the first two steps.",
};

interface Drawing {
  block: Block;
  lead: boolean;
}

export default function WireframeDemo() {
  const { values, set } = useSandbox("wireframe");
  const { screen, fidelity, notes } = values;
  const [pointed, setPointed] = useState<Block | null>(null);
  const blocks: readonly Block[] = WIREFRAME_SCREENS[screen];
  const lead = leadBlock(screen, values.lead);
  const order = [lead, ...blocks.filter((block) => block !== lead)];
  const Draw = { "Lo-fi": Sketch, "Mid-fi": Labeled, "Hi-fi": Finished }[fidelity];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto w-full max-w-[540px]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${fidelity} wireframe of a ${screen} screen. The ${lead.name} stands out most.`}
          className="block h-auto w-full rounded-xl border border-[var(--fg-border-strong)] bg-white"
        >
          <defs>
            <filter id="pen" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="wobble" />
              <feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.2" />
            </filter>
            <pattern id="paper" width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="6" cy="6" r="0.6" fill="#cfd4dc" />
            </pattern>
            <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7c3f1d" />
              <stop offset="1" stopColor="#e08a4a" />
            </linearGradient>
            <radialGradient id="glow">
              <stop offset="0" stopColor="#fff3d6" stopOpacity="0.95" />
              <stop offset="1" stopColor="#fff3d6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#1e3a8a" />
              <stop offset="1" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          {fidelity === "Lo-fi" && <rect width={WIDTH} height={HEIGHT} fill="url(#paper)" />}
          <g filter={fidelity === "Lo-fi" ? "url(#pen)" : undefined}>
            {blocks.map((block) => (
              <Draw key={block.id} block={block} lead={block === lead} />
            ))}
          </g>
        </svg>
        {blocks.map((block) => (
          <button
            key={`${screen} ${block.id}`}
            type="button"
            data-testid={`wireframe-${block.id}`}
            aria-pressed={block === lead}
            aria-label={`Make the ${block.name} the main thing`}
            onClick={() => set({ lead: block.id })}
            onPointerEnter={() => setPointed(block)}
            onPointerLeave={() => setPointed(null)}
            onFocus={() => setPointed(block)}
            onBlur={() => setPointed(null)}
            className="absolute cursor-pointer rounded-md ring-[#c2410c]/60 outline-none hover:ring-2 focus-visible:ring-3 focus-visible:ring-[#c2410c]"
            style={{
              left: `${(block.x / WIDTH) * 100}%`,
              top: `${(block.y / HEIGHT) * 100}%`,
              width: `${(block.w / WIDTH) * 100}%`,
              height: `${(block.h / HEIGHT) * 100}%`,
            }}
          >
            {notes && (
              <span
                className={cn(
                  "absolute flex size-5 items-center justify-center rounded-full bg-[#c2410c] text-[11px] font-semibold text-white ring-2 ring-white",
                  // These start with words instead of a frame, so the number moves clear of them.
                  ["title", "text", "field"].includes(block.kind) ? "-top-4 -left-3.5" : "-top-2.5 -left-2.5",
                )}
              >
                {order.indexOf(block) + 1}
              </span>
            )}
          </button>
        ))}
      </div>
      <p className="fg-note min-h-10">
        {pointed && pointed !== lead
          ? `This is the ${pointed.name}. Click it to make it the main thing on the screen.`
          : LESSONS[fidelity]}
      </p>
    </div>
  );
}

function trendPoints({ x, y, w, h }: Block, top: number) {
  return TREND.map((value, i) => [
    x + 14 + (i / (TREND.length - 1)) * (w - 28),
    y + top + (h - top - 12) * (1 - value),
  ]);
}

function Sketch({ block, lead }: Drawing) {
  const { kind, x, y, w, h } = block;
  const middle = y + h / 2;
  const line = (x1: number, y1: number, x2: number, y2: number, strokeWidth?: number) => (
    <line key={`${x1} ${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={strokeWidth} />
  );
  const inside: Record<BlockKind, ReactNode> = {
    nav:
      w > h
        ? [0.08, 0.4, 0.72].map((at) => line(x + w * at, middle, x + w * (at + 0.2), middle))
        : [0, 1, 2, 3].map((i) => line(x + 12, y + 24 + i * 22, x + w - 14 - (i % 2) * 14, y + 24 + i * 22)),
    title: line(x, middle, x + w * 0.8, middle, lead ? 9 : 5),
    text: [0, 1, 2].map((i) => line(x, y + 4 + i * 11, x + w * (0.95 - i * 0.2), y + 4 + i * 11)),
    image: [line(x, y, x + w, y + h), line(x + w, y, x, y + h)],
    chart: <polyline points={trendPoints(block, 14).join(" ")} />,
    stat: [
      line(x + 12, y + h * 0.32, x + w * 0.45, y + h * 0.32),
      line(x + 12, y + h * 0.68, x + w * 0.66, y + h * 0.68, lead ? 7 : 4),
    ],
    field: line(x, y + 5, x + w * 0.32, y + 5),
    button: line(x + w * 0.28, middle, x + w * 0.72, middle, 3),
  };
  const framed = kind !== "title" && kind !== "text";
  const top = kind === "field" ? 14 : 0;

  return (
    <g fill="none" stroke={INK} strokeWidth={lead ? 2.8 : 1.3} strokeLinecap="round">
      {framed && (
        <rect x={x} y={y + top} width={w} height={h - top} rx={kind === "button" ? 8 : 3} />
      )}
      {inside[kind]}
    </g>
  );
}

function Labeled({ block, lead }: Drawing) {
  const { kind, x, y, w, h, mid } = block;
  if (kind === "title") {
    return (
      <Words x={x} y={y + h * 0.78} size={lead ? 19 : 14} weight={lead ? 700 : 600}>
        {mid}
      </Words>
    );
  }
  if (kind === "text") {
    return (
      <Words x={x} y={y + 12} size={lead ? 14 : 10} weight={lead ? 600 : 400} color={lead ? INK : GRAY}>
        {mid}
      </Words>
    );
  }
  const top = kind === "field" ? 15 : 0;
  const fill = lead ? "#4b5563" : PALE;
  const color = lead ? "#ffffff" : INK;
  const detail = lead ? "#7d8694" : LINE;

  return (
    <>
      <rect x={x} y={y + top} width={w} height={h - top} rx="4" fill={fill} stroke={lead ? fill : LINE} />
      {kind === "image" && <path d={`M${x} ${y}l${w} ${h}M${x + w} ${y}l${-w} ${h}`} stroke={detail} />}
      {kind === "chart" &&
        trendPoints(block, 22).map(([left, height]) => (
          <rect key={left} x={left - 9} y={height} width="18" height={y + h - 1 - height} fill={detail} />
        ))}
      {kind === "field" ? (
        <Words x={x} y={y + 10} size={9.5} weight={lead ? 700 : 500}>
          {mid}
        </Words>
      ) : (
        <Words x={x + w / 2} y={y + h / 2 + 3.5} size={10} weight={500} color={color} halo={fill} center>
          {mid}
        </Words>
      )}
    </>
  );
}

const FIGURES: Record<string, [value: string, change: string]> = {
  sales: ["$12.4k", "+8%"],
  visits: ["3,208", "+3%"],
};

function Finished({ block, lead }: Drawing) {
  const { id, kind, x, y, w, h, hi } = block;
  const soft = lead ? "#dbeafe" : GRAY;

  switch (kind) {
    case "title":
      return (
        <Words x={x} y={y + h * 0.8} size={lead ? 21 : 15} weight={lead ? 800 : 600}>
          {hi}
        </Words>
      );
    case "text":
      return (
        <>
          <Words x={x} y={y + 11} size={lead ? 13 : 10} weight={lead ? 700 : 400} color={lead ? INK : GRAY}>
            {hi}
          </Words>
          <Words x={x} y={y + 26} size={10} color={GRAY}>
            Tap the base to dim it.
          </Words>
        </>
      );
    case "button":
      return (
        <>
          <rect x={x} y={y} width={w} height={h} rx="8" fill={lead ? ACCENT : "#ffffff"} stroke={lead ? ACCENT : "#9ca3af"} />
          <Words x={x + w / 2} y={y + h / 2 + 3.8} size={10.5} weight={600} color={lead ? "#ffffff" : INK} center>
            {hi}
          </Words>
        </>
      );
    case "stat": {
      const figure = FIGURES[id];
      if (!figure) {
        return (
          <Words x={x} y={y + h * 0.72} size={lead ? 30 : 19} weight={lead ? 800 : 600} color={lead ? ACCENT : INK}>
            {hi}
          </Words>
        );
      }
      return (
        <>
          <Card {...block} lead={lead} />
          <Words x={x + 11} y={y + 17} size={9} color={soft}>
            {hi}
          </Words>
          <Words x={x + 11} y={y + 37} size={17} weight={700} color={lead ? "#ffffff" : INK}>
            {figure[0]}
          </Words>
          <Words x={x + w - 32} y={y + 36} size={9} weight={600} color={lead ? "#ffffff" : "#15803d"}>
            {figure[1]}
          </Words>
        </>
      );
    }
    case "chart": {
      const points = trendPoints(block, 26);
      const stroke = lead ? "#ffffff" : ACCENT;
      const [first, last] = [points[0], points[points.length - 1]];
      return (
        <>
          <Card {...block} lead={lead} />
          <Words x={x + 12} y={y + 17} size={9} weight={500} color={soft}>
            {hi}
          </Words>
          <path
            d={`M${points.join("L")}L${last[0]} ${y + h - 10}L${first[0]} ${y + h - 10}Z`}
            fill={stroke}
            opacity="0.16"
          />
          <polyline points={points.join(" ")} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    }
    case "image":
      return id === "image" && w === h ? <Lamp {...block} /> : <Brand {...block} />;
    case "field":
      return (
        <>
          <Words x={x} y={y + 10} size={9.5} weight={500}>
            {hi}
          </Words>
          <rect
            x={x}
            y={y + 15}
            width={w}
            height={h - 15}
            rx="6"
            fill="#ffffff"
            stroke={lead ? ACCENT : "#9ca3af"}
            strokeWidth={lead ? 2.2 : 1}
          />
          <Words x={x + 9} y={y + 32} size={9.5} color={GRAY}>
            {id === "email" ? "you@example.com" : "At least 12 characters"}
          </Words>
        </>
      );
    case "nav":
      return w > h ? <Tabs {...block} lead={lead} /> : <Sidebar {...block} lead={lead} />;
  }
}

function Card({ x, y, w, h, lead }: Block & { lead: boolean }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx="8" fill={lead ? ACCENT : "#ffffff"} stroke={lead ? ACCENT : "#dfe3e8"} />
  );
}

function Tabs({ x, y, w, h, lead }: Block & { lead: boolean }) {
  return (
    <>
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke="#dfe3e8" />
      <line x1={x} y1={y + h} x2={x + 38} y2={y + h} stroke={lead ? ACCENT : INK} strokeWidth="2" />
      {["Details", "Reviews", "Shipping"].map((label, i) => (
        <Words
          key={label}
          x={x + i * 62}
          y={y + 21}
          size={lead ? 12 : 10}
          weight={i === 0 || lead ? 600 : 400}
          color={i > 0 ? GRAY : lead ? ACCENT : INK}
        >
          {label}
        </Words>
      ))}
    </>
  );
}

function Sidebar({ x, y, w, h, hi, lead }: Block & { lead: boolean }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="8" fill={lead ? "#1e3a8a" : "#f3f5f8"} />
      <rect x={x + 9} y={y + 11} width="11" height="11" rx="3" fill={lead ? "#ffffff" : ACCENT} />
      <Words x={x + 25} y={y + 20.5} size={10.5} weight={700} color={lead ? "#ffffff" : INK}>
        {hi}
      </Words>
      {["Home", "Orders", "Clients", "Settings"].map((label, i) => (
        <Words key={label} x={x + 10} y={y + 46 + i * 20} size={9} weight={i ? 400 : 600} color={lead ? "#dbeafe" : i ? GRAY : INK}>
          {label}
        </Words>
      ))}
    </>
  );
}

function Lamp({ x, y, w, h }: Block) {
  const centerX = x + w / 2;
  const centerY = y + h / 2;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="10" fill="url(#warm)" />
      <circle cx={centerX} cy={centerY} r="62" fill="url(#glow)" />
      <path d={`M${centerX - 30} ${centerY}a30 30 0 0 1 60 0z`} fill="#fffaf0" />
      <path d={`M${centerX} ${centerY}v38`} stroke="#3f1d0b" strokeWidth="4" />
      <rect x={centerX - 19} y={centerY + 36} width="38" height="6" rx="3" fill="#3f1d0b" />
    </>
  );
}

function Brand({ x, y, w, h, hi }: Block) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="10" fill="url(#brand)" />
      <circle cx={x + w * 0.5} cy={y + h * 0.42} r="34" fill="none" stroke="#bfdbfe" strokeWidth="2" />
      <circle cx={x + w * 0.5} cy={y + h * 0.42} r="16" fill="#ffffff" />
      <Words x={x + w / 2} y={y + h - 22} size={16} weight={700} color="#ffffff" center>
        {hi}
      </Words>
    </>
  );
}

interface WordsProps {
  x: number;
  y: number;
  size: number;
  weight?: number;
  color?: string;
  center?: boolean;
  // Painted around the letters, so lines behind them don't cut through.
  halo?: string;
  children: string;
}

function Words({ x, y, size, weight = 400, color = INK, center, halo, children }: WordsProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={color}
      textAnchor={center ? "middle" : undefined}
      stroke={halo}
      strokeWidth={halo && 6}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}
