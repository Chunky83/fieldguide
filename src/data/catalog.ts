import { registry, specimenOrder } from "@/data/terms";
import { plateId } from "@/lib/search";
import type { TermEntry } from "@/types/fieldguide";

export function listSpecimens(): TermEntry[] {
  return specimenOrder.map((id) => registry[id]);
}

export function getSpecimen(id: string): TermEntry | undefined {
  return registry[id];
}

export function specimenPlate(id: string): string {
  const index = specimenOrder.findIndex((item) => item === id);
  return index >= 0 ? plateId(index) : "FG-??";
}

export function relatedSpecimens(entry: TermEntry): TermEntry[] {
  return entry.related
    .map((id) => registry[id])
    .filter((item): item is TermEntry => Boolean(item));
}
