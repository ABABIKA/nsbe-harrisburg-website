// NSBE + Penn State palette. The same values are CSS variables in
// app/globals.css; keep the two in step. Penn State navy and blue do the
// structural work; NSBE red, gold and green are accents.
export const PALETTE = {
  navy: "#001e44", // Penn State Nittany Navy
  blue: "#1e407c", // Penn State Beaver Blue
  pugh: "#96bee6", // Penn State Pugh Blue, text on navy only
  gold: "#e0b23a", // Torch Gold, Torch Tokens and accents; never text on light
  red: "#c8102e", // NSBE red, Join button and flame stripe
  green: "#3f8f4a", // NSBE green, flame stripe only
  paper: "#f5f7fa",
  ink: "#0d1b2e",
  muted: "#4a5a70",
  line: "#d8dfea",
  white: "#ffffff",
} as const;

export type PaletteKey = keyof typeof PALETTE;

// Every text color / background pairing the design uses. `large` means the
// text is at least 24px, or bold and at least 18.66px (WCAG large text).
export const TEXT_PAIRS: { fg: PaletteKey; bg: PaletteKey; large?: boolean }[] = [
  { fg: "white", bg: "navy" },
  { fg: "white", bg: "blue" },
  { fg: "pugh", bg: "navy" },
  { fg: "pugh", bg: "blue", large: true },
  { fg: "gold", bg: "navy" },
  { fg: "ink", bg: "paper" },
  { fg: "ink", bg: "white" },
  { fg: "muted", bg: "white" },
  { fg: "muted", bg: "paper" },
  { fg: "blue", bg: "white" },
  { fg: "blue", bg: "paper" },
  { fg: "white", bg: "red" },
  { fg: "navy", bg: "white" },
  { fg: "navy", bg: "paper" },
];

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.x contrast ratio between two #rrggbb colors. */
export function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}
