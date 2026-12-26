export type Naming = "Vague" | "Clever" | "Clear";
export type Goal = "Send shoes back" | "Find a late parcel" | "Clean muddy shoes";

export interface ScentSettings {
  goal: Goal;
  naming: Naming;
  lines: boolean;
}

export interface Place {
  id: string;
  names: Record<Naming, string>;
  line: string;
}
export interface Page extends Place {
  text: string;
}
export interface Section extends Place {
  pages: readonly Page[];
}

const named = (Clear: string, Vague: string, Clever: string) => ({ Clear, Vague, Clever });

// The help pages of a shoe shop. The shop is made up.
export const SECTIONS: readonly Section[] = [
  {
    id: "delivery",
    names: named("Orders and delivery", "Services", "On the road"),
    line: "Track a parcel, change an address, or cancel an order.",
    pages: [
      {
        id: "track",
        names: named("Track a late parcel", "Status", "Where on earth is it?"),
        line: "See where it is now, and what to do when it is late.",
        text: "Type in your order number to see the last stop of your parcel. If nothing has moved for 3 days, write to us and we send a new pair.",
      },
      {
        id: "address",
        names: named("Change the delivery address", "Details", "New nest"),
        line: "Possible until the box leaves our store.",
        text: "Open your order and pick a new address. Once the box has left, the driver can only bring it to the old one.",
      },
      {
        id: "cancel",
        names: named("Cancel an order", "Requests", "Hit the brakes"),
        line: "Free until the box is packed.",
        text: "Open your order and press Cancel. You pay nothing as long as the box is not packed yet.",
      },
    ],
  },
  {
    id: "returns",
    names: named("Returns and refunds", "Solutions", "Second thoughts"),
    line: "Send shoes back, swap a size, or get your money back.",
    pages: [
      {
        id: "send",
        names: named("Send a pair back", "Process", "The boomerang"),
        line: "Print a label and drop the box at a post office.",
        text: "Put the shoes in their box, print the label, and drop the box at any post office within 30 days. It costs nothing.",
      },
      {
        id: "swap",
        names: named("Swap for another size", "Options", "Trading places"),
        line: "The new size comes first.",
        text: "Tell us the size you need. The new pair comes first, and the old one travels in the same box.",
      },
      {
        id: "money",
        names: named("When you get your money", "Timeline", "Worth the wait"),
        line: "Up to 5 days after your box arrives.",
        text: "We pay you the way you paid us, up to 5 days after your box arrives.",
      },
    ],
  },
  {
    id: "sizes",
    names: named("Sizes and fit", "Resources", "Find your sole mate"),
    line: "Measure your foot and pick the right size.",
    pages: [
      {
        id: "measure",
        names: named("Measure your foot", "Guide", "Toe the line"),
        line: "With a sheet of paper and a pen.",
        text: "Stand on a sheet of paper, draw around your foot, and measure the longest line.",
      },
      {
        id: "chart",
        names: named("Size chart", "Reference", "By the numbers"),
        line: "EU, UK and US sizes side by side.",
        text: "Find the length of your foot in the first column and read your size next to it.",
      },
      {
        id: "width",
        names: named("Wide and narrow feet", "Variants", "Room to wiggle"),
        line: "Which models come in three widths.",
        text: "Six of our models come in three widths. Look for the letter after the size.",
      },
    ],
  },
  {
    id: "care",
    names: named("Cleaning and repair", "Information", "Tender loving care"),
    line: "Wash off mud, dry wet shoes, or mend a sole.",
    pages: [
      {
        id: "mud",
        names: named("Clean off mud", "Basics", "Spa day"),
        line: "With a brush, warm water and a little soap.",
        text: "Let the mud dry first, then brush it off. Wash the rest away with warm water and a little soap.",
      },
      {
        id: "wet",
        names: named("Dry wet shoes", "Advanced", "After the rain"),
        line: "Paper inside, and never on a heater.",
        text: "Fill the shoes with paper and leave them in the open air for a night. A heater makes leather crack.",
      },
      {
        id: "sole",
        names: named("Mend a worn sole", "Support", "Sole searching"),
        line: "Post them to us, or find a shop near you.",
        text: "A new sole takes our workshop a week. The list of shops shows who does it while you wait.",
      },
    ],
  },
  {
    id: "account",
    names: named("Your account", "More", "Behind the curtain"),
    line: "Change your password or your email, or close the account.",
    pages: [
      {
        id: "password",
        names: named("Change your password", "Security", "Open sesame"),
        line: "We email you a link.",
        text: "Press Forgot password on the sign-in page. The link in the email works for an hour.",
      },
      {
        id: "email",
        names: named("Change your email", "Preferences", "You have mail"),
        line: "Both addresses get a message.",
        text: "Type in the new address and open the link we email you there.",
      },
      {
        id: "close",
        names: named("Close your account", "Other", "The long goodbye"),
        line: "Your data is gone after 30 days.",
        text: "Press Close account at the bottom of your profile. You can change your mind for 30 days.",
      },
    ],
  },
];

// The page that settles each goal, and the words that point to it.
const GOALS: Record<Goal, { section: string; page: string; words: readonly string[]; example: string }> = {
  "Send shoes back": {
    section: "returns",
    page: "send",
    words: ["send", "back", "return", "returns", "refund", "refunds"],
    example: "someone who wants to send shoes back",
  },
  "Find a late parcel": {
    section: "delivery",
    page: "track",
    words: ["parcel", "late", "track", "delivery", "order", "orders"],
    example: "someone whose parcel is late",
  },
  "Clean muddy shoes": {
    section: "care",
    page: "mud",
    words: ["clean", "cleaning", "mud", "wash"],
    example: "someone with muddy shoes",
  },
};

export const SHORTEST = 2;

export function wayTo(goal: Goal) {
  const { section: sectionId, page: pageId, ...rest } = GOALS[goal];
  const section = SECTIONS.find(({ id }) => id === sectionId)!;
  return { section, page: section.pages.find(({ id }) => id === pageId)!, ...rest };
}

export interface Piece {
  text: string;
  helps: boolean;
}

export function markWords(text: string, goal: Goal): Piece[] {
  const { words } = GOALS[goal];
  return text
    .split(/([A-Za-z]+)/)
    .filter(Boolean)
    .map((part) => ({ text: part, helps: words.includes(part.toLowerCase()) }));
}

export const pointsTo = (text: string, goal: Goal) => markWords(text, goal).some(({ helps }) => helps);

export type Click = "right" | "wrong" | "back";

export interface Trail {
  section: string | null;
  page: string | null;
  clicks: readonly Click[];
}

export const START: Trail = { section: null, page: null, clicks: [] };

export function follow(trail: Trail, id: string, goal: Goal): Trail {
  const { section, page } = wayTo(goal);
  const right = trail.section === null ? id === section.id : id === page.id;
  const clicks: Click[] = [...trail.clicks, right ? "right" : "wrong"];
  return trail.section === null ? { section: id, page: null, clicks } : { ...trail, page: id, clicks };
}

export function goBack(trail: Trail): Trail {
  const clicks: Click[] = [...trail.clicks, "back"];
  return trail.page === null ? { section: null, page: null, clicks } : { ...trail, page: null, clicks };
}

export const isFound = (trail: Trail, goal: Goal) => trail.page === GOALS[goal].page;

export const countClicks = (count: number) => (count === 1 ? "1 click" : `${count} clicks`);

export function tellTrail(trail: Trail, goal: Goal): string {
  const count = countClicks(trail.clicks.length);
  if (!isFound(trail, goal)) return `${count} so far`;
  return trail.clicks.length === SHORTEST ? `Found with ${count}, the shortest way` : `Found with ${count}. ${SHORTEST} would do.`;
}

export function judge({ goal, naming, lines }: ScentSettings): { ok: boolean; text: string } {
  const { section } = wayTo(goal);
  if (pointsTo(section.names[naming], goal)) {
    return {
      ok: true,
      text: lines
        ? "The right link says what you came for, and its line says it again. One look is enough."
        : "The right link says what you came for, so nobody has to guess.",
    };
  }
  if (lines) return { ok: false, text: "The names do not help. People have to read every line to find the one that does." };
  return naming === "Clever"
    ? { ok: false, text: "Funny once you know the answer. Until then, people guess, open a page and go back." }
    : { ok: false, text: "Nothing on this page points the way. People guess, open a page and go back." };
}
