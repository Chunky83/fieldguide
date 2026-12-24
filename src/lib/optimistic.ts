export type SideName = "waiting" | "optimistic";

export interface Request {
  id: number;
  target: boolean;
  // How the server will treat it, fixed at the press. The settings may change before the answer.
  delay: number;
  fails: boolean;
}

// Both lists talk to one server, so an item holds one set of facts and each list shows them its own way.
export interface Item {
  id: string;
  label: string;
  // What the server last agreed to.
  saved: boolean;
  // Still on their way, oldest first.
  requests: readonly Request[];
  // What the newest request asked for, when the server refused it.
  refused: boolean | null;
}

export interface Todo {
  items: readonly Item[];
  // The number of the last press.
  pressed: number | null;
  last: { kind: "press" | "again" | "saved" | "refused" | "same"; itemId: string } | null;
}

export type Action = { type: "press"; itemId: string; request: Request } | { type: "answer"; request: number };

const item = (id: string, label: string, saved = false): Item => ({ id, label, saved, requests: [], refused: null });

export const START: Todo = {
  items: [item("plants", "Water plants", true), item("folder", "Rename folder"), item("photos", "Back up photos")],
  pressed: null,
  last: null,
};

// The waiting list shows only what the server agreed to. The optimistic one shows what was asked for.
export function shown(side: SideName, { saved, requests }: Item): boolean {
  return (side === "optimistic" ? requests.at(-1)?.target : undefined) ?? saved;
}

export const isBusy = ({ requests }: Item) => requests.length > 0;

// A refusal that leaves the item as it was asked to be needs no second try.
export const retryTarget = ({ requests, refused, saved }: Item) =>
  requests.length === 0 && refused !== saved ? refused : null;

export const inFlight = ({ items, pressed }: Todo) =>
  items.flatMap(({ requests }) => requests).find(({ id }) => id === pressed) ?? null;

function answered(entry: Item, { id, target, fails }: Request): Item {
  // A yes settles every older request too, so an answer that comes in late cannot undo a newer one.
  if (!fails) return { ...entry, saved: target, requests: entry.requests.filter((request) => request.id > id) };
  const newest = entry.requests.at(-1)?.id === id && entry.refused === null;
  return {
    ...entry,
    requests: entry.requests.filter((request) => request.id !== id),
    refused: newest ? target : entry.refused,
  };
}

export function reduce(state: Todo, action: Action): Todo {
  const replace = (next: Item) => state.items.map((entry) => (entry.id === next.id ? next : entry));

  if (action.type === "press") {
    const { itemId, request } = action;
    const found = state.items.find(({ id }) => id === itemId);
    if (!found) return state;
    return {
      items: replace({ ...found, requests: [...found.requests, request], refused: null }),
      pressed: request.id,
      last: { kind: isBusy(found) ? "again" : "press", itemId },
    };
  }

  for (const entry of state.items) {
    const request = entry.requests.find(({ id }) => id === action.request);
    if (!request) continue;
    const next = answered(entry, request);
    // An answer is news only once nothing newer is on its way.
    if (isBusy(next)) return { ...state, items: replace(next) };
    const kind = next.refused === null ? "saved" : retryTarget(next) === null ? "same" : "refused";
    return { ...state, items: replace(next), last: { kind, itemId: entry.id } };
  }
  return state;
}

export function narrate({ items, last }: Todo): string {
  if (!last) return "Press any box. Both lists get the same press.";
  const label = `“${items.find((entry) => entry.id === last.itemId)?.label}”`;
  return {
    press: `${label}: the optimistic list already shows it. The other list is waiting.`,
    again: `${label} again: the optimistic list already shows it. The other box stays busy until the last answer.`,
    saved: `The server said yes to ${label}. It is saved.`,
    refused: `The server said no to ${label}. The optimistic list took the change back.`,
    same: `The server said no to ${label}, but it already is the way you last asked for.`,
  }[last.kind];
}

// A little longer than the slowest server, so that what follows the answer still shows.
export const CHART_SECONDS = 3.5;

export const chartPercent = (seconds: number) => Math.round((seconds / CHART_SECONDS) * 1000) / 10;

export const milliseconds = (seconds: number) => `${Math.round(seconds * 1000)} ms`;
