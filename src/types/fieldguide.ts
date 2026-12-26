import type { SpecimenId } from "@/data/terms";

export type TermCategory =
  | "ui"
  | "ux-flow"
  | "shaders"
  | "visual-styles"
  | "art-styles"
  | "motion";

export type DemoRendererKind =
  | "css-svg"
  | "canvas-2d"
  | "glsl-shader"
  | "r3f-3d";

export interface PromptRecipe {
  phrase: string;
  // Written from the default settings of the term's sandbox. Search reads it.
  fullPrompt: string;
  modelHints?: string[];
  pairsWith: SpecimenId[];
}

export interface Source {
  title: string;
  by: string;
  year?: number;
  href: string;
  note: string;
}

export interface TermEntry {
  id: SpecimenId;
  name: string;
  aliases: string[];
  category: TermCategory;
  tags: string[];
  meaning: string;
  useWhen: string[];
  avoidWhen: string[];
  related: SpecimenId[];
  sources: Source[];
  prompt: PromptRecipe;
  demo: {
    renderer: DemoRendererKind;
    module: string;
  };
  // The module of a drawing that shows the same idea. It gets a tab beside the demo.
  illustration?: string;
  status: "draft" | "reviewed";
}

// The full prompt is missing here, because the term's sandbox settings write it.
export type TermSource = Omit<TermEntry, "prompt" | "sources"> & {
  prompt: Omit<TermEntry["prompt"], "fullPrompt">;
};

export const CATEGORY_LABELS: Record<TermCategory, string> = {
  ui: "UI",
  "ux-flow": "UX & Flow",
  shaders: "Shaders",
  "visual-styles": "Visual Styles",
  "art-styles": "Art Styles",
  motion: "Motion",
};

export const CATEGORY_ORDER: TermCategory[] = [
  "ui",
  "ux-flow",
  "shaders",
  "visual-styles",
  "art-styles",
  "motion",
];
