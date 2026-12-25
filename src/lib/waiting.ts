export type Sign = "Nothing" | "Spinner" | "Progress bar" | "Skeleton";

export interface WaitSettings {
  seconds: number;
  answers: boolean;
  sign: Sign;
  pieces: boolean;
}

// The same search with every kindness left out.
export const silent = ({ seconds }: WaitSettings): WaitSettings => ({
  seconds,
  answers: false,
  sign: "Nothing",
  pieces: false,
});

export interface Flight {
  id: string;
  airline: string;
  leaves: string;
  arrives: string;
  price: number;
  // When its airline answers, as a part of the whole wait.
  share: number;
}

export const FLIGHTS: readonly Flight[] = [
  { id: "northline", airline: "Northline", leaves: "07:10", arrives: "12:25", price: 142, share: 0.25 },
  { id: "papaya", airline: "Papaya Air", leaves: "09:40", arrives: "15:05", price: 118, share: 0.45 },
  { id: "bluekite", airline: "Blue Kite", leaves: "13:15", arrives: "18:20", price: 167, share: 0.7 },
  { id: "skerry", airline: "Skerry Air", leaves: "18:55", arrives: "23:50", price: 96, share: 1 },
];

// How far one search is. seconds is null before the first press.
export interface Look {
  busy: boolean;
  sign: Sign;
  answered: number;
  flights: readonly Flight[];
}

export function lookAt(settings: WaitSettings, passed: number | null): Look {
  if (passed === null) return { busy: false, sign: "Nothing", answered: 0, flights: [] };
  const answered = FLIGHTS.filter(({ share }) => share * settings.seconds <= passed + 1e-6);
  const done = answered.length === FLIGHTS.length;
  return {
    busy: !done && settings.answers,
    sign: done ? "Nothing" : settings.sign,
    answered: answered.length,
    flights: done || settings.pieces ? answered : [],
  };
}

export interface Stretch {
  look: "blank" | "sign" | "flights";
  from: number;
  to: number;
  // How many flights are on screen meanwhile.
  flights: number;
}

// What is on screen from the press to the last flight, cut wherever a flight comes in.
export function stretches({ seconds, sign, pieces }: WaitSettings): Stretch[] {
  const waiting = sign === "Nothing" ? "blank" : "sign";
  if (!pieces) return [{ look: waiting, from: 0, to: seconds, flights: 0 }];
  const cuts = [0, ...FLIGHTS.map(({ share }) => share * seconds)];
  return cuts.slice(1).map((to, i) => ({ look: i === 0 ? waiting : "flights", from: cuts[i], to, flights: i }));
}

const firstFlight = ({ seconds, pieces }: WaitSettings) => (pieces ? FLIGHTS[0].share * seconds : seconds);

// How long the screen stays as it was after the press.
const quietFor = (settings: WaitSettings) =>
  settings.answers || settings.sign !== "Nothing" ? 0 : firstFlight(settings);

export const inSeconds = (seconds: number) => `${seconds.toFixed(1)} s`;

const SHOWS: Record<Sign, string> = {
  Nothing: "It says nothing at first",
  Spinner: "A spinner shows at once",
  "Progress bar": "A progress bar shows at once",
  Skeleton: "Gray shapes show at once",
};

export function tellLane(settings: WaitSettings) {
  const { seconds, answers, sign, pieces } = settings;
  const end = inSeconds(seconds);
  if (quietFor(settings) === seconds) return `Nothing at all for ${end}, then every flight.`;
  const start = answers ? "The button answers at once" : SHOWS[sign];
  return pieces
    ? `${start}, the first flight comes after ${inSeconds(firstFlight(settings))}, the last after ${end}.`
    : `${start}, and every flight comes after ${end}.`;
}

// After 1 second a wait breaks the train of thought, and after about 10 the mind is somewhere else.
export function judge(settings: WaitSettings): { ok: boolean; text: string } {
  const { seconds, answers, sign, pieces } = settings;
  if (seconds <= 1) {
    if (sign === "Nothing") {
      return answers
        ? { ok: true, text: "Under a second, an answer from the button is enough. Anything more would only flicker." }
        : { ok: false, text: "It is quick, but the button never says that it heard you. That costs nothing to add." };
    }
    return { ok: false, text: `The ${sign.toLowerCase()} is gone before anyone can read it. Under a second, leave it out.` };
  }
  const quiet = quietFor(settings);
  if (quiet > 1) {
    return { ok: false, text: `For ${inSeconds(quiet)} nothing shows that the press worked. People press again, or they leave.` };
  }
  if (sign === "Nothing" && !pieces) {
    return { ok: false, text: "The button answers, and then nothing moves until the end. It looks as if the search got stuck." };
  }
  if (!pieces && sign !== "Progress bar") {
    const name = sign.toLowerCase();
    return seconds > 10
      ? { ok: false, text: `Past 10 seconds, a ${name} is not enough. Show how much is done, or people give up.` }
      : { ok: true, text: `The ${name} shows that the press worked. Flights that come in one by one would help even more.` };
  }
  return { ok: true, text: "The wait is just as long on both sides. Yours feels shorter, because something new keeps happening." };
}

export interface Search {
  seconds: number;
  passed: number;
  // Someone pressed again on a side that never said it was working.
  again: boolean;
}

export const isRunning = (search: Search | null): search is Search =>
  search !== null && search.passed < search.seconds;

export interface Pick {
  airline: string;
  // How long the silent side stayed empty after the pick.
  early: number;
}

export function narrate(search: Search | null, pick: Pick | null): string {
  if (!search) return "Press either button. Both searches start together and take equally long.";
  const long = inSeconds(search.seconds);
  if (pick) {
    return pick.early > 0
      ? `You picked ${pick.airline}. The silent side stayed empty for another ${inSeconds(pick.early)}.`
      : `You picked ${pick.airline}.`;
  }
  if (!isRunning(search)) return `Both were done after ${long}. Which wait felt shorter?`;
  return search.again ? "It was already searching. It just never said so." : `Both are searching now, for ${long}.`;
}
