// The card keeps these in both themes, because it is a specimen of a style.
export const BRUTAL_INK = "#111111";
export const BRUTAL_CARD = "#fffdf7";
export const BRUTAL_HINT = "#4a4a4a";

interface Fill {
  name: string;
  color: string;
}

interface Palette {
  back: Fill;
  main: Fill;
  extra: Fill;
}

export const BRUTAL_PALETTES = {
  Lemon: {
    back: { name: "lemon yellow", color: "#ffe14d" },
    main: { name: "hot pink", color: "#ff6fb1" },
    extra: { name: "sky blue", color: "#8ad4ff" },
  },
  Gum: {
    back: { name: "bubblegum pink", color: "#ff9fd2" },
    main: { name: "sunflower yellow", color: "#ffd633" },
    extra: { name: "aqua", color: "#6ee7d8" },
  },
  Mint: {
    back: { name: "mint green", color: "#a6f0c4" },
    main: { name: "tangerine", color: "#ff9838" },
    extra: { name: "lilac", color: "#c8b4ff" },
  },
  Paper: {
    back: { name: "paper cream", color: "#f3ead3" },
    main: { name: "tomato red", color: "#ff6a4d" },
    extra: { name: "cornflower blue", color: "#9cb6ff" },
  },
} satisfies Record<string, Palette>;

export type BrutalPalette = keyof typeof BRUTAL_PALETTES;

export function fillNames(palette: BrutalPalette) {
  const { back, main, extra } = BRUTAL_PALETTES[palette];
  return `${back.name}, ${main.name} and ${extra.name}`;
}

// Offset to the lower right, with no blur and no spread.
export const hardShadow = (offset: number) => `${offset}px ${offset}px 0 ${BRUTAL_INK}`;

export function brutalNote(border: number, offset: number) {
  if (offset === 0) {
    return "With no shadow the card goes flat, and a pressed button has nowhere to go. Raise Shadow offset.";
  }
  if (border <= 2 && offset <= 3) {
    return "Tamed this far, it drifts toward an ordinary flat UI. The style lives on a thick line and a long shadow.";
  }
  if (border === 1) {
    return "A 1px line is too thin to look drawn. This style lives on a thick outline, so raise Outline.";
  }
  if (offset <= 2) {
    return `A ${offset}px shadow hardly shows, and a pressed button hardly moves. Raise Shadow offset.`;
  }
  if (border >= 5 && offset >= 9) {
    return "Turned up this far, the lines crowd the words. Good for a poster, heavy for a busy screen.";
  }
  const recipe = `a ${border}px outline, one flat color inside and a ${offset}px shadow with no blur`;
  return `The recipe: ${recipe}. Hold down a button in the card and it moves into its shadow.`;
}
