import { choice, live, range, sandbox, toggle } from "@/lib/params";
import { flashTime } from "./model";

export const settings = sandbox({
  params: {
    frames: range("Impact frames", { min: 0, max: 3, step: 1, initial: 1 }),
    look: choice("Look of the hit", ["Black and white", "Flipped colors", "Two colors"], "Black and white"),
    lines: toggle("Speed lines", true),
    bids: toggle("Also on every bid", false),
    speed: choice("Playback", ["Slow motion", "Full speed"], "Full speed", { view: true }),
  },
  presets: {
    "One frame": { frames: 1, look: "Black and white", lines: true, bids: false },
    Comic: { frames: 2, look: "Two colors", lines: true, bids: false },
    "No impact": { frames: 0, bids: false },
    "Too much": { frames: 3, bids: true },
  },
  // Without a frame there is no look to talk about, and two draws in a row could ask for the same thing.
  shuffle: (random) => ({
    frames: 1 + Math.floor(random() * 3),
    look: (["Black and white", "Flipped colors", "Two colors"] as const)[Math.floor(random() * 3)],
    lines: random() < 0.5,
    bids: random() < 0.5,
  }),
  prompt: (v) => {
    if (v.frames === 0) {
      const bids = v.bids ? "The same goes for every new bid." : "On a new bid only the number jumps.";
      return live`Bring the “SOLD” stamp down on this auction card ${"without an impact frame"}: ${"the card gives way a little when it lands, and keeps its normal colors all the time"}. ${bids}`;
    }
    const count = v.frames === 1 ? "1 frame" : `${v.frames} frames`;
    const look = {
      "Black and white": "in pure black and white, with light and dark swapped",
      "Flipped colors": "with every color flipped, like a photo negative",
      "Two colors": "in two flat colors, black on yellow",
    }[v.look];
    const lines = v.lines ? "with thin lines that point at the stamp" : "with no extra lines";
    const bids = v.bids
      ? "Do the same on every new bid."
      : "Keep it for the sale: on a new bid only the number jumps.";
    return live`Add an impact frame when the “SOLD” stamp lands on this auction card. For ${`${count} at 24 a second, about ${flashTime(v.frames)} ms`}, show the whole card ${look}, ${lines}. Let nothing move while it shows, then go straight back to normal and let the card settle. ${bids} Never flash more than three times in a second, and leave the flash out for people who ask for less motion.`;
  },
});
