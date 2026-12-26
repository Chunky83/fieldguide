import { live, type Live, type Segment } from "@/lib/params";

export const EMPTY_CAUSES = ["First use", "No results", "All done"] as const;
export const EMPTY_TONES = ["Plain", "Friendly"] as const;

export type EmptyCause = (typeof EMPTY_CAUSES)[number];
export type EmptyTone = (typeof EMPTY_TONES)[number];

export interface EmptySettings {
  cause: EmptyCause;
  art: boolean;
  explain: boolean;
  action: boolean;
  tone: EmptyTone;
}

interface Words {
  headline: string;
  line: string;
}

const COPY: Record<EmptyCause, Record<EmptyTone, Words>> = {
  "First use": {
    Plain: { headline: "No projects yet", line: "Projects you create show up here." },
    Friendly: { headline: "No projects yet. Ready to start one?", line: "Make one, and you’ll find it right here." },
  },
  "No results": {
    Plain: { headline: "No projects match ‘zebra’", line: "Check the spelling or clear the filters." },
    Friendly: { headline: "We couldn’t find ‘zebra’", line: "Try another spelling, or clear the filters." },
  },
  "All done": {
    Plain: { headline: "You’re all caught up", line: "New tasks show up here." },
    Friendly: { headline: "Nice work, you’re all caught up", line: "We’ll put new tasks here when they arrive." },
  },
};

interface NextStep {
  button: string;
  // What the list holds once the button was pressed.
  items: readonly { id: string; name: string; detail: string }[];
}

const NEXT: Record<EmptyCause, NextStep | null> = {
  "First use": {
    button: "New project",
    items: [{ id: "untitled", name: "Untitled project", detail: "Created just now" }],
  },
  "No results": {
    button: "Clear filters",
    items: [
      { id: "website", name: "Website redesign", detail: "Updated yesterday" },
      { id: "newsletter", name: "Spring newsletter", detail: "Updated on Monday" },
      { id: "handbook", name: "Client handbook", detail: "Archived in May" },
    ],
  },
  "All done": null,
};

export interface EmptyPart {
  id: "why" | "what" | "next";
  name: string;
  ok: boolean;
  note: string;
}

export function emptyScreen({ cause, art, explain, action, tone }: EmptySettings) {
  const next = NEXT[cause];
  // With everything off, not even the headline is written for the reason.
  const bare = !art && !explain && !(action && next);
  const { headline, line } = COPY[cause][tone];
  return {
    bare,
    art,
    headline: bare ? (tone === "Plain" ? "No data" : "Nothing here yet") : headline,
    line: explain ? line : null,
    next: action ? next : null,
  };
}

export function emptyParts(settings: EmptySettings): EmptyPart[] {
  const { cause, explain } = settings;
  const { bare, headline, next } = emptyScreen(settings);
  const done = cause === "All done";
  const search = cause === "No results";
  return [
    {
      id: "why",
      name: "Why it’s empty",
      ok: !bare,
      note: bare ? `“${headline}” doesn’t say why.` : "The headline says so.",
    },
    {
      id: "what",
      name: search ? "What to try" : "What will be here",
      ok: explain,
      note: explain
        ? search
          ? "The line says how to fix the search."
          : "The line says what shows up here."
        : search
          ? "Nothing says how to fix it."
          : "Nothing says what belongs here.",
    },
    {
      id: "next",
      name: "Next step",
      ok: done ? !bare : next !== null,
      note: done
        ? bare
          ? "Is there anything to do? No telling."
          : "No button: nothing is left to do."
        : next
          ? `The button says “${next.button}”.`
          : "No button, so no way on.",
    },
  ];
}

// All done ignores the button setting, so a shuffle of it alone would seem broken.
export function shuffleEmpty(random: () => number): Partial<EmptySettings> {
  const pick = <T>(from: readonly T[]) => from[Math.floor(random() * from.length)];
  const cause = pick(EMPTY_CAUSES);
  const [art, explain, action] = [random() < 0.5, random() < 0.5, random() < 0.5];
  const rest = { cause, art, explain, tone: pick(EMPTY_TONES) };
  return cause === "All done" ? rest : { ...rest, action };
}

const ASKS: Record<EmptyCause, { who: string; headline: string; line: string }> = {
  "First use": {
    who: "a first-time user",
    headline: "says nothing has been created yet",
    line: "says what will appear here",
  },
  "No results": {
    who: "a search that finds nothing",
    headline: "says nothing matched and repeats the search term",
    line: "suggests checking the spelling or clearing the filters",
  },
  "All done": {
    who: "someone who has finished everything",
    headline: "says they are all caught up",
    line: "says what will show up here next",
  },
};

function series(items: Live[]): Live {
  return items.flatMap((item, i): Segment[] =>
    i === 0 ? [...item] : [{ text: i === items.length - 1 ? ", and " : ", ", live: false }, ...item],
  );
}

export function emptyPrompt(settings: EmptySettings): Live {
  const { cause, art, explain, tone } = settings;
  const { bare, headline, next } = emptyScreen(settings);
  const asks = ASKS[cause];
  const voice =
    tone === "Plain"
      ? live`Write it in a ${"plain"} voice, in sentence case with ${"no exclamation marks"}.`
      : live`Write it in a ${"friendly"} voice, ${"warm and personal"}, in sentence case.`;
  const place = live`Center it in the empty area, and never show it while the data is still loading.`;

  if (bare) {
    const without = "no illustration, no explanation and no button";
    const words = live`${"only the words"} “${headline}”`;
    return live`Design the empty state for ${asks.who}: ${words}, with ${without}. ${voice} ${place}`;
  }

  const parts = [live`a headline that ${asks.headline}`];
  if (art) parts.push(live`${"a small line illustration"}`);
  if (explain) parts.push(live`one line that ${asks.line}`);
  if (next) parts.push(live`one primary button for the next step (“${next.button}”)`);
  const none = next
    ? live``
    : cause === "All done"
      ? live` ${"Leave out the button, because there is nothing left to do."}`
      : live` ${"Do not add a button."}`;

  return live`Design the empty state for ${asks.who}: ${series(parts)}.${none} ${voice} ${place}`;
}
