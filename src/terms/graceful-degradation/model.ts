export type Part = "photo" | "booking" | "map" | "reviews";
export type Plan = "Error page" | "Leave a hole" | "Step down";

export interface Faults extends Record<Part, boolean> {
  plan: Plan;
}

// What each part is there for, how a guest does it when all is well, and how with the simpler stand-in.
export const PARTS: readonly { part: Part; name: string; job: string; full: string; simple: string }[] = [
  { part: "booking", name: "the booking form", job: "Book a table", full: "with the form", simple: "by phone" },
  { part: "map", name: "the map", job: "Find the way", full: "on the map", simple: "from the address" },
  { part: "photo", name: "the photo", job: "See what it is like", full: "in the photo", simple: "from a description" },
  {
    part: "reviews",
    name: "the reviews",
    job: "Hear what others think",
    full: "in the reviews",
    simple: "from a saved score",
  },
];

export type State = "works" | "simpler" | "gone";

export const brokenParts = (faults: Faults) => PARTS.filter(({ part }) => faults[part]);

export function stateOf(part: Part, faults: Faults): State {
  if (faults.plan === "Error page") return brokenParts(faults).length > 0 ? "gone" : "works";
  if (!faults[part]) return "works";
  return faults.plan === "Step down" ? "simpler" : "gone";
}

export function judge(faults: Faults): { ok: boolean; text: string } {
  const broken = brokenParts(faults).length;
  const gone = PARTS.filter(({ part }) => stateOf(part, faults) === "gone").length;
  if (broken === 0) return { ok: true, text: "Everything works, so no plan is needed yet. Break a part and see what the page does." };
  if (faults.plan === "Error page") {
    const one = broken === 1 ? "One part broke" : `${broken} of ${PARTS.length} parts broke`;
    return broken === PARTS.length
      ? { ok: false, text: "Every part broke, and the guest gets no address and no phone number, only an apology." }
      : { ok: false, text: `${one}, and took the working ${PARTS.length - broken === 1 ? "one" : "ones"} down too. The guest is gone.` };
  }
  if (faults.plan === "Leave a hole") {
    if (gone === PARTS.length) {
      return { ok: false, text: "Only the name and the hours are left. The guest finds no phone number, no address, and nobody to ask." };
    }
    return {
      ok: false,
      text: `The rest still works, but ${gone === 1 ? "one thing is" : `${gone} things are`} out of reach, and nothing tells the guest another way.`,
    };
  }
  return broken === PARTS.length
    ? { ok: true, text: "Every part is down, and a guest can still do all 4 things. Plain words are enough for that." }
    : { ok: true, text: `${broken === 1 ? "One part is" : `${broken} parts are`} down, and a guest can still do all 4 things. Only the comfort is less.` };
}

export const TIMES = ["18:30", "19:15", "20:00", "21:30"] as const;
export const GUESTS = ["1 guest", "2 guests", "3 guests", "4 guests", "5 guests", "6 guests"] as const;

export const REVIEWS = [
  { id: "ines", who: "Ines", stars: 5, text: "The bass was gone in five minutes. We stayed for three hours." },
  { id: "tomas", who: "Tomas", stars: 4, text: "Ask for a table by the window. You can watch the boats come in." },
  { id: "ruth", who: "Ruth", stars: 5, text: "Kind people, short menu, and bread I still think about." },
];
