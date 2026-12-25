import Fuse from "fuse.js";
import type { TermCategory, TermEntry } from "@/types/fieldguide";
import { CATEGORY_LABELS } from "@/types/fieldguide";

export interface SpecimenQuery {
  query: string;
  category: TermCategory | "all";
}

// Words that say nothing about a look or a feel.
const FILLER = new Set(
  (
    "a an and are as at be but by can do does for from get gets has have how i in into is it its like look looks " +
    "make makes me my no not of on or so some something that the their them then there they thing things this to " +
    "what when where which while who why with you your"
  ).split(" "),
);

const split = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => !FILLER.has(word));

// "Glow", "glows" and "glowing" are one word to someone who describes what they saw. An "er" stays on,
// because a shade is not a shader.
function stem(word: string): string {
  const bare = word.replace(/s$/, "").replace(/(?:ing|ed|ly|e)$/, "").replace(/[iy]$/, "");
  return bare.length < 3 ? word : bare.replace(/([bdfgklmnprtz])\1$/, "$1");
}

// A word counts for the best place it stands in, so the places go from the least to the best.
function weigh(entry: TermEntry): Map<string, number> {
  const places: [number, string[]][] = [
    [1, [entry.prompt.phrase, entry.prompt.fullPrompt]],
    [2, [entry.meaning, ...entry.useWhen]],
    [3, entry.tags],
    [4, entry.aliases],
    [5, [entry.name, CATEGORY_LABELS[entry.category]]],
  ];
  return new Map(
    places.flatMap(([worth, texts]) => split(texts.join(" ")).map((word) => [stem(word), worth] as const)),
  );
}

// People who know a term type its name. The others describe it, so every word they type counts alone.
export function createSearch(entries: TermEntry[]) {
  const pages = entries.map((entry) => ({ entry, words: weigh(entry) }));
  const known = [...new Set(pages.flatMap(({ words }) => [...words.keys()]))];
  const spelling = new Fuse(known, { threshold: 0.3, distance: 10 });
  const names = new Fuse(entries, { keys: ["name", "aliases", "tags"], threshold: 0.25, ignoreLocation: true });

  function meant(word: string, unfinished: boolean): string[] {
    const stemmed = stem(word);
    const same = known.filter(
      (other) => other === stemmed || (unfinished && word.length > 2 && other.startsWith(word)),
    );
    if (same.length > 0 || word.length < 4) return same;
    return spelling.search(stemmed, { limit: 1 }).map(({ item }) => item);
  }

  return ({ query, category }: SpecimenQuery): TermEntry[] => {
    const open = pages.filter(({ entry }) => category === "all" || entry.category === category);
    if (!query.trim()) return open.map(({ entry }) => entry);

    const scores = new Map<TermEntry, number>();
    split(query).forEach((word, i, { length }) => {
      const same = meant(word, i === length - 1);
      const hits = open
        .map(({ entry, words }) => ({ entry, worth: Math.max(0, ...same.map((other) => words.get(other) ?? 0)) }))
        .filter(({ worth }) => worth > 0);
      const rarity = Math.log(1 + open.length / hits.length);
      for (const { entry, worth } of hits) scores.set(entry, (scores.get(entry) ?? 0) + worth * rarity);
    });

    const best = Math.max(...scores.values());
    const found = [...scores].filter(([, score]) => score >= best / 2).sort(([, a], [, b]) => b - a);
    if (found.length > 0) return found.map(([entry]) => entry);

    // Two words typed as one, like "pixelart", still come close to a name.
    const near = new Set(names.search(query).map(({ item }) => item));
    return open.filter(({ entry }) => near.has(entry)).map(({ entry }) => entry);
  };
}
