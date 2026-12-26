export type BlockKind = "nav" | "title" | "text" | "image" | "chart" | "stat" | "field" | "button";

export interface Block {
  id: string;
  kind: BlockKind;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  // Shown at mid fidelity.
  mid: string;
  // Shown at high fidelity.
  hi: string;
}

export const WIREFRAME_VIEW = { width: 360, height: 232 };

// Blocks are in reading order. Every screen needs an `action` block.
export const WIREFRAME_SCREENS = {
  Dashboard: [
    { id: "nav", kind: "nav", name: "navigation", x: 16, y: 16, w: 72, h: 200, mid: "Menu", hi: "Acme" },
    { id: "title", kind: "title", name: "page title", x: 104, y: 20, w: 130, h: 20, mid: "Page title", hi: "This week" },
    { id: "action", kind: "button", name: "New report button", x: 252, y: 18, w: 92, h: 26, mid: "Button", hi: "New report" },
    { id: "sales", kind: "stat", name: "sales figure", x: 104, y: 60, w: 112, h: 48, mid: "Metric", hi: "Sales" },
    { id: "visits", kind: "stat", name: "visits figure", x: 232, y: 60, w: 112, h: 48, mid: "Metric", hi: "Visits" },
    { id: "chart", kind: "chart", name: "trend chart", x: 104, y: 124, w: 240, h: 92, mid: "Chart", hi: "Orders per day" },
  ],
  Product: [
    { id: "image", kind: "image", name: "product photo", x: 16, y: 16, w: 140, h: 140, mid: "Photo", hi: "Aurora lamp" },
    { id: "title", kind: "title", name: "product name", x: 176, y: 22, w: 150, h: 22, mid: "Product title", hi: "Aurora lamp" },
    { id: "text", kind: "text", name: "description", x: 176, y: 56, w: 160, h: 30, mid: "Short description", hi: "Soft light, warm glow" },
    { id: "price", kind: "stat", name: "price", x: 176, y: 92, w: 88, h: 36, mid: "Price", hi: "$48" },
    { id: "action", kind: "button", name: "Add to cart button", x: 176, y: 138, w: 116, h: 32, mid: "Button", hi: "Add to cart" },
    { id: "nav", kind: "nav", name: "detail tabs", x: 16, y: 184, w: 328, h: 32, mid: "Tabs", hi: "Details" },
  ],
  "Sign-up": [
    { id: "image", kind: "image", name: "brand panel", x: 16, y: 16, w: 132, h: 200, mid: "Brand image", hi: "Acme" },
    { id: "title", kind: "title", name: "heading", x: 172, y: 24, w: 160, h: 22, mid: "Heading", hi: "Create your account" },
    { id: "email", kind: "field", name: "email field", x: 172, y: 62, w: 172, h: 42, mid: "Email", hi: "Email" },
    { id: "password", kind: "field", name: "password field", x: 172, y: 114, w: 172, h: 42, mid: "Password", hi: "Password" },
    { id: "action", kind: "button", name: "Sign up button", x: 172, y: 172, w: 172, h: 32, mid: "Button", hi: "Sign up" },
  ],
} as const satisfies Record<string, readonly Block[]>;

export type WireframeScreen = keyof typeof WIREFRAME_SCREENS;

// The main button takes over when a screen has no such block.
export function leadBlock(screen: WireframeScreen, id: string): Block {
  const blocks: readonly Block[] = WIREFRAME_SCREENS[screen];
  const found = blocks.find((block) => block.id === id) ?? blocks.find((block) => block.id === "action");
  if (!found) throw new Error(`The ${screen} wireframe has no action block.`);
  return found;
}
