import Fuse from "fuse.js";
import type { TermCategory, TermEntry } from "@/types/fieldguide";
import { CATEGORY_LABELS } from "@/types/fieldguide";

export interface SpecimenQuery {
  query: string;
  category: TermCategory | "all";
}

function haystack(entry: TermEntry): string {
  return [
    entry.name,
    entry.id,
    entry.meaning,
    entry.prompt.phrase,
    entry.prompt.fullPrompt,
    CATEGORY_LABELS[entry.category],
    ...entry.aliases,
    ...entry.tags,
  ].join(" ");
}

export function createSpecimenIndex(entries: TermEntry[]) {
  return new Fuse(entries, {
    keys: [
      { name: "name", weight: 0.4 },
      { name: "aliases", weight: 0.2 },
      { name: "tags", weight: 0.15 },
      { name: "meaning", weight: 0.15 },
      { name: "prompt.fullPrompt", weight: 0.1 },
    ],
    threshold: 0.38,
    ignoreLocation: true,
  });
}

export function filterSpecimens(
  entries: TermEntry[],
  { query, category }: SpecimenQuery,
): TermEntry[] {
  const scoped =
    category === "all"
      ? entries
      : entries.filter((entry) => entry.category === category);
  const needle = query.trim();
  if (!needle) return scoped;

  const fuse = createSpecimenIndex(scoped);
  const fuzzy = fuse.search(needle).map((hit) => hit.item);
  if (fuzzy.length > 0) return fuzzy;

  const lower = needle.toLowerCase();
  return scoped.filter((entry) => haystack(entry).toLowerCase().includes(lower));
}

export function plateId(index: number): string {
  return `FG-${String(index + 1).padStart(2, "0")}`;
}
