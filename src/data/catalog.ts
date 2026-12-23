import { registry, specimenOrder } from "@/data/terms";
import type { TermEntry } from "@/types/fieldguide";

export function listSpecimens(): TermEntry[] {
  return specimenOrder.map((id) => registry[id]);
}

export function getSpecimen(id: string): TermEntry | undefined {
  return registry[id];
}

export function relatedSpecimens(entry: TermEntry): TermEntry[] {
  return entry.related
    .map((id) => registry[id])
    .filter((item): item is TermEntry => Boolean(item));
}
