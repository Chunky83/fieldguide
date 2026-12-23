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

export interface DemoControl {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit?: string;
}

export interface PromptRecipe {
  phrase: string;
  fullPrompt: string;
  modelHints?: string[];
  pairsWith: string[];
}

export interface AssetBundle {
  poster: string;
  glb?: string;
  textures?: string[];
  sourceBlend?: string;
  sizeKb: number;
  license: string;
}

export interface TermEntry {
  id: string;
  name: string;
  aliases: string[];
  category: TermCategory;
  tags: string[];
  meaning: string;
  useWhen: string[];
  avoidWhen: string[];
  related: string[];
  prompt: PromptRecipe;
  demo: {
    renderer: DemoRendererKind;
    module: string;
    controls: DemoControl[];
    assets?: AssetBundle;
  };
  source?: { label: string; url: string };
  fromPost?: boolean;
  status: "draft" | "reviewed";
}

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
