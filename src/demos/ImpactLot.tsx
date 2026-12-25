import type { ReactNode } from "react";
import { speedLines, type Look, type Pose } from "@/lib/impactFrame";
import "./ImpactFrameDemo.css";

const PICTURE = { width: 588, height: 192 };
// Around the stamp, and around the price under the picture.
const LINES = { stamp: speedLines(400, 96).join(""), price: speedLines(286, 232).join("") };

interface ImpactLotProps {
  price: number;
  bids: number;
  sold: boolean;
  // What just hit the card: the stamp, or a new price.
  what: "stamp" | "price";
  pose: Pose;
  look: Look;
  lines: boolean;
  children: ReactNode;
}

export function ImpactLot({ price, bids, sold, what, pose, look, lines, children }: ImpactLotProps) {
  const { scale, lift, tilt, ink, push, impact } = pose;
  const fall = `translateY(${-lift * 70}px) rotate(${-9 - tilt}deg) scale(${scale})`;
  return (
    <div
      className="impact-lot @container relative isolate overflow-hidden rounded-xl border border-[var(--fg-border-strong)]"
      data-look={impact ? look : undefined}
      style={{ transform: `translateY(${push * 5}px) scale(${1 - Math.abs(push) * 0.012})` }}
    >
      {/* Two tones need a light card to start from, also in the dark theme. */}
      <div
        className="impact-lot-body relative bg-[var(--fg-surface)] text-[var(--fg-text)]"
        data-mode={impact && look !== "Flipped colors" ? "light" : undefined}
      >
        <div className="relative h-44 @lg:h-48">
          <Armchair className="block size-full" />
          {impact && lines && (
            <svg
              aria-hidden
              viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
            >
              <path d={LINES[what]} fill="#111827" />
            </svg>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 @lg:h-20 @lg:py-0">
          <div className="min-w-0 @lg:w-52">
            <p className="truncate text-base font-semibold text-[var(--fg-text)]">Wool armchair, 1962</p>
            <p className="fg-note">Lot 12, one owner</p>
          </div>
          <div className="tabular-nums">
            <p className="fg-note">
              {sold ? "Sold after" : "Now at"} {bids} bids
            </p>
            <p
              className="origin-left text-2xl leading-7 font-semibold text-[var(--fg-text)]"
              style={what === "price" ? { transform: `scale(${1 + (scale - 1) * 0.35})` } : undefined}
            >
              €{price}
            </p>
          </div>
          <div className="ml-auto flex gap-2">{children}</div>
        </div>
        <span
          aria-hidden
          className="impact-stamp absolute"
          style={what === "stamp" ? { opacity: ink, transform: fall } : { opacity: 0 }}
        >
          SOLD
        </span>
      </div>
    </div>
  );
}

function Armchair({ className }: { className: string }) {
  return (
    <svg
      viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A red armchair beside a floor lamp"
      className={className}
    >
      <rect width="588" height="192" fill="#e6dece" />
      <path d="M300 0H470L560 146H390Z" fill="#f2ecdf" />
      <path d="M44 146L66 48H102L166 146Z" fill="#f4ead2" />
      <rect y="146" width="588" height="46" fill="#cfb48d" />
      <path d="M0 162H588M0 178H588" stroke="#c0a37b" strokeWidth="1.5" />
      <rect y="140" width="588" height="6" fill="#f8f4ea" />
      <ellipse cx="86" cy="172" rx="24" ry="4" fill="#4a3522" />
      <path d="M86 172V46" stroke="#4a3522" strokeWidth="4" />
      <path d="M70 16H102L114 50H58Z" fill="#2f5d62" />
      <path d="M58 50H114" stroke="#1e4246" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="222" cy="176" rx="82" ry="6" fill="#6b5236" />
      <path d="M174 146L165 176M270 146L279 176" stroke="#4a2c18" strokeWidth="8" strokeLinecap="round" />
      <path d="M168 58Q168 28 198 26H246Q276 28 276 58V122H168Z" fill="#a03324" />
      <path d="M182 62Q182 42 202 40H242Q262 42 262 62V108H182Z" fill="#b5412f" />
      <path d="M182 62Q182 42 202 40H242Q262 42 262 62" fill="none" stroke="#efb3a4" strokeWidth="2.5" strokeLinecap="round" />
      {[202, 222, 242].map((x) => (
        <circle key={x} cx={x} cy="72" r="3" fill="#efb3a4" />
      ))}
      <rect x="146" y="82" width="34" height="68" rx="15" fill="#8a291c" />
      <rect x="264" y="82" width="34" height="68" rx="15" fill="#8a291c" />
      <path d="M154 98Q155 89 163 88M272 98Q273 89 281 88" fill="none" stroke="#efb3a4" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="176" y="108" width="92" height="26" rx="11" fill="#b5412f" />
      <path d="M184 116H260" stroke="#efb3a4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M176 134H268V150H176Z" fill="#8a291c" />
      <path d="M282 112L292 128" stroke="#4a3522" strokeWidth="1.5" />
      <g transform="rotate(12 298 140)">
        <rect x="284" y="128" width="28" height="22" rx="3" fill="#fffaf0" stroke="#4a3522" strokeWidth="1.5" />
        <text x="298" y="144" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2b1c10">
          12
        </text>
      </g>
    </svg>
  );
}
