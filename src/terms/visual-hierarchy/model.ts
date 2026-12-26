export interface Piece {
  name: string;
  fontSize: number;
  weight: number;
  // 1 is full-strength text, lower is softer.
  strength: number;
  filled?: boolean;
}

// A solid fill pulls about as hard as this much extra text size.
const FILL_PULL = 12;
// The first piece wins clearly when it pulls this many times harder than the second.
const CLEAR_LEAD = 1.15;

function pull({ fontSize, weight, strength, filled }: Piece) {
  return fontSize * (weight / 400) * strength + (filled ? FILL_PULL : 0);
}

// A rule of thumb for what the eye reads first, not a measurement.
export function readingOrder(pieces: readonly Piece[]): { names: string[]; clear: boolean } {
  const ranked = [...pieces].sort((a, b) => pull(b) - pull(a));
  return {
    names: ranked.map((piece) => piece.name),
    clear: ranked.length < 2 || pull(ranked[0]) >= pull(ranked[1]) * CLEAR_LEAD,
  };
}
