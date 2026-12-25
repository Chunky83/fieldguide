import {
  along,
  bodyOf,
  CONTACT,
  HANDLE,
  HEALTH,
  jointOf,
  poseOf,
  shiverOf,
  type Body,
  type Fight,
  type Point,
  type Pose,
} from "@/lib/hitstop";

const GROUND = 250;
const FLAGS = ["var(--yard-red)", "var(--yard-cream)", "var(--yard-teal)"];
const PETALS: Point[] = [[96, 84], [236, 40], [342, 122], [520, 66], [610, 150], [424, 30]];

const at = (points: readonly Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
const line = (...points: Point[]) => `M${at(points)}`;

interface SceneProps {
  fight: Fight;
  shiver: boolean;
  label: string;
}

export function HitstopScene({ fight, shiver, label }: SceneProps) {
  const pose = poseOf(fight.swing);
  return (
    <svg viewBox="0 6 640 264" role="img" aria-label={label} className="hitstop-scene md:fg-tall block aspect-[640/264] w-full md:aspect-auto">
      <Yard world={fight.world} />
      <ellipse cx={pose.hip} cy={GROUND + 3} rx="58" ry="8" className="hitstop-shadow" />
      <ellipse cx="430" cy={GROUND + 3} rx={56 + Math.abs(fight.tilt) * 0.4} ry="9" className="hitstop-shadow" />
      <Dummy fight={fight} aside={shiverOf(fight, shiver)} />
      <Trail fight={fight} />
      <Fighter pose={pose} body={bodyOf(pose)} />
      <Burst fight={fight} />
      <Score fight={fight} />
    </svg>
  );
}

// The yard goes on past the picture on every side, because the window decides how much of it shows.
const SPANS = [-672, 0, 672];

function Yard({ world }: { world: number }) {
  return (
    <>
      <defs>
        <linearGradient id="yard-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="212">
          <stop stopColor="#28345f" />
          <stop offset="0.6" stopColor="#705d8f" />
          <stop offset="1" stopColor="#e2976c" />
        </linearGradient>
        <linearGradient id="yard-floor" gradientUnits="userSpaceOnUse" x1="0" y1="210" x2="0" y2="300">
          <stop stopColor="#8d6257" />
          <stop offset="1" stopColor="#5b3d41" />
        </linearGradient>
      </defs>
      <path d="M-700 -400H1340V212H-700Z" fill="url(#yard-sky)" />
      <circle cx="548" cy="168" r="30" fill="#ffdfa6" />
      {SPANS.map((x) => (
        <g key={x} transform={`translate(${x})`}>
          <path d="M0 176Q70 134 150 168T330 156T520 172T672 176V214H0Z" fill="#4d4a7c" />
          <path d="M0 196Q110 164 230 188T450 182T672 196V214H0Z" fill="#343764" />
          <path d={FENCE} className="hitstop-fence" />
          <path d="M0 22Q336 62 672 22" className="hitstop-rope" />
          <Flags world={world} />
        </g>
      ))}
      <path d="M-700 210H1340V800H-700Z" fill="url(#yard-floor)" />
      <path d={STONES} className="hitstop-stones" />
      {PETALS.map(([x, y], i) => {
        const left = ((((x - world * (0.03 + i * 0.004) + 200) % 1040) + 1040) % 1040) - 200;
        const down = y + 9 * Math.sin(world / 420 + i * 2) + ((world * 0.012 + i * 20) % 60);
        return (
          <ellipse
            key={x}
            data-testid="hitstop-petal"
            rx="4.6"
            ry="2.5"
            fill="#ffc3cb"
            transform={`translate(${left.toFixed(1)} ${down.toFixed(1)}) rotate(${(world / 9 + i * 50).toFixed(0)})`}
          />
        );
      })}
    </>
  );
}

const FENCE = `M0 186H672M0 202H672${Array.from({ length: 14 }, (_, i) => `M${i * 48 + 10} 174V212`).join("")}`;
const STONES = `M-700 226H1340M-700 258H1340M-700 304H1340${Array.from({ length: 17 }, (_, i) => {
  const x = (i - 8) * 128;
  return `M${320 + x} 210L${320 + x * 2.1} 340`;
}).join("")}`;

function Flags({ world }: { world: number }) {
  return Array.from({ length: 13 }, (_, i) => {
    const t = (i + 0.5) / 13;
    const x = 672 * t;
    const y = 22 + 80 * t * (1 - t);
    const wave = 5 * Math.sin(world / 170 + i * 1.3);
    return (
      <path
        key={x}
        d={`M${x - 11} ${y}L${x + 11} ${y}Q${x + 7 + wave} ${y + 13} ${x + wave * 1.8} ${y + 27}Q${x - 6 + wave} ${y + 13} ${x - 11} ${y}Z`}
        fill={FLAGS[i % 3]}
      />
    );
  });
}

function Dummy({ fight, aside }: { fight: Fight; aside: number }) {
  const { tilt, dent, health } = fight;
  const squash = `translate(44 -98) scale(${1 - 0.2 * dent} ${1 + 0.07 * dent}) translate(-44 98)`;
  return (
    <g transform={`translate(${430 + aside} ${GROUND}) rotate(${tilt.toFixed(2)})`}>
      <path d="M0 0V-60" stroke="#5a3a2a" strokeWidth="13" strokeLinecap="round" />
      <path d="M-14 2H14M-11 -6H11M-14 -14H14" stroke="#c9ced9" strokeWidth="4" strokeLinecap="round" />
      <path d="M-66 -120L66 -112" stroke="#7a5236" strokeWidth="11" strokeLinecap="round" />
      <g transform={squash}>
        <path d="M-40 -124Q-50 -92 -36 -58Q0 -38 36 -58Q50 -92 40 -124Q0 -160 -40 -124Z" fill="#dcae68" />
        <path d="M10 -146Q50 -128 41 -92Q38 -62 8 -48Q22 -96 10 -146Z" fill="#c08f4c" />
        <path d="M-41 -122Q0 -108 41 -122M-38 -62Q0 -48 38 -62" className="hitstop-band" />
        <circle cx="-8" cy="-92" r="21" fill="#f6ecd6" />
        <circle cx="-8" cy="-92" r="14" fill="#d9503f" />
        <circle cx="-8" cy="-92" r="6.5" fill="#f6ecd6" />
      </g>
      <g transform={`translate(${dent * 5} ${-166 + dent * 4}) rotate(${dent * 10})`}>
        <circle r="23" fill="#e8c27f" />
        <path d="M8 -21A23 23 0 0 1 8 21Q18 0 8 -21Z" fill="#cfa15c" />
        <path d="M-20 13Q0 24 20 13" className="hitstop-band" />
        {health > 0 && dent < 0.5 ? (
          <path d="M-12 -6V-1M4 -6V-1M-10 8Q-4 12 3 8" className="hitstop-face" />
        ) : (
          <path d="M-15 -8L-8 -1M-8 -8L-15 -1M1 -8L8 -1M8 -8L1 -1M-9 9H4" className="hitstop-face" />
        )}
      </g>
    </g>
  );
}

function Fighter({ pose, body }: { pose: Pose; body: Body }) {
  const { hip, shoulder, hands } = body;
  const backHand = along(hands, pose.mallet, -13);
  const chest = along(shoulder, pose.lean + 90, 6);
  const [headX, headY] = along(shoulder, pose.lean - 86, 25);
  const leg = (foot: number, cloth: string) => {
    const heel: Point = [foot, GROUND - 5];
    return (
      <>
        <path d={line(hip, jointOf(hip, heel, 37, 38, -1), heel)} stroke={cloth} strokeWidth="21" />
        <path d={`M${foot - 5} ${GROUND - 2}H${foot + 10}`} stroke="#c98a62" strokeWidth="9" />
      </>
    );
  };
  const arm = (hand: Point, cloth: string) => {
    const elbow = jointOf(chest, hand, 31, 31, 1);
    return (
      <>
        <path d={line(elbow, hand)} stroke="#c98a62" strokeWidth="9.5" />
        <path d={line(chest, elbow)} stroke={cloth} strokeWidth="16" />
        <circle cx={hand[0]} cy={hand[1]} r="7" fill="#c98a62" />
      </>
    );
  };
  return (
    <g className="hitstop-fighter">
      {leg(pose.back, "#cfc5b0")}
      {arm(backHand, "#cfc5b0")}
      <path d={line(hip, chest)} stroke="#f5efe1" strokeWidth="35" />
      {leg(pose.front, "#f5efe1")}
      <g transform={`translate(${hip[0]} ${hip[1] - 4}) rotate(${pose.lean})`}>
        <path d="M-17 0H17" stroke="#2a2236" strokeWidth="8" strokeLinecap="butt" />
        <path d="M6 2L2 20M8 2L15 18" stroke="#2a2236" strokeWidth="5" />
      </g>
      <g transform={`translate(${headX} ${headY}) rotate(${pose.lean * 0.6})`}>
        <path d="M-15 -4Q-34 -2 -42 9M-15 -4Q-30 6 -36 18" stroke="#d9503f" strokeWidth="5" />
        <circle r="17.5" fill="#c98a62" />
        <path d="M-17.5 2A17.5 17.5 0 0 1 14 -11Q0 -8 -5 1Q-9 8 -14 11Q-17 7 -17.5 2Z" fill="#2b1b1e" />
        <circle cx="-9" cy="-19" r="7" fill="#2b1b1e" />
        <path d="M-17 -5Q0 -12 17 -5" stroke="#d9503f" strokeWidth="5.5" />
        <path d="M8 1V4.5M5 10H11" className="hitstop-face" />
      </g>
      <g data-testid="hitstop-mallet" transform={`translate(${hands[0]} ${hands[1]}) rotate(${pose.mallet})`}>
        <path d={`M-24 0H${HANDLE}`} stroke="#8a5a35" strokeWidth="7" />
        <rect x={HANDLE - 17} y="-26" width="34" height="52" rx="6" fill="#b07a48" />
        <path d={`M${HANDLE - 17} -15H${HANDLE + 17}M${HANDLE - 17} 15H${HANDLE + 17}`} stroke="#5f4030" strokeWidth="6" strokeLinecap="butt" />
      </g>
      {arm(hands, "#f5efe1")}
    </g>
  );
}

const TRAIL = Array.from({ length: 15 }, (_, i) => i * 3);

// The mallet moves far between two frames, so the way it came is drawn as a streak.
function Trail({ fight: { swing, stop } }: { fight: Fight }) {
  if (!swing || (swing.stopped !== null && !stop)) return null;
  const ends = TRAIL.filter((ago) => ago <= swing.at).map((ago) => {
    const pose = poseOf({ ...swing, at: swing.at - ago });
    const { hands } = bodyOf(pose);
    return [along(hands, pose.mallet, HANDLE + 16), along(hands, pose.mallet, HANDLE - 18 + ago * 0.7)] as const;
  });
  const outer = ends.map(([far]) => far);
  if (outer.length < 2 || Math.hypot(outer[0][0] - outer[1][0], outer[0][1] - outer[1][1]) < 3) return null;
  const inner = ends.map(([, near]) => near).reverse();
  return <path d={`M${at([...outer, ...inner])}Z`} fill="#fff8e6" opacity="0.5" />;
}

function Burst({ fight }: { fight: Fight }) {
  const { stop, dent, sparks, swing } = fight;
  const size = (stop?.kind ?? swing?.kind) === "heavy" ? 52 : 31;
  const star = Array.from({ length: 20 }, (_, i) => {
    const far = i % 2 ? 0.42 : 1 - 0.25 * (i % 4 ? 1 : 0);
    return along([CONTACT.x, CONTACT.y], i * 18 + 6, size * far);
  });
  return (
    <>
      {dent > 0.25 && (
        <>
          <path d={`M${at(star)}Z`} fill="#fff3c4" />
          <circle cx={CONTACT.x} cy={CONTACT.y} r={size * 0.36} fill="#ffffff" />
        </>
      )}
      {sparks.map(({ id, x, y, vx, vy, age }) => (
        <path
          key={id}
          d={line([x, y], [x - vx * 0.045, y - vy * 0.045])}
          stroke={id % 2 ? "#ffd166" : "#fff3c4"}
          strokeWidth="4"
          strokeLinecap="round"
          opacity={Math.min(1, (620 - age) / 260)}
        />
      ))}
    </>
  );
}

function Score({ fight: { health, number } }: { fight: Fight }) {
  const wide = 148;
  return (
    <>
      <g transform="translate(476 238)">
        <rect x="-4" y="-4" width={wide + 8} height="17" rx="8.5" fill="#1b1a33" />
        <rect width={wide} height="9" rx="4.5" fill="#4d4a7c" />
        <rect width={(wide * health) / HEALTH} height="9" rx="4.5" fill={health > 34 ? "#7bd88f" : "#ff9b6b"} />
      </g>
      {number && (
        <text x="452" y={82 - 26 * Math.min(1, number.age / 500)} className="hitstop-number" opacity={Math.min(1, (900 - number.age) / 250)}>
          {number.text}
        </text>
      )}
    </>
  );
}
