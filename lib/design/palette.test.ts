import { describe, expect, it } from "vitest";
import { PALETTE, TEXT_PAIRS, contrastRatio } from "./palette";

describe("contrastRatio", () => {
  it("is 21 for white on black", () => {
    expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
  });

  it("matches the WCAG value for mid gray on white", () => {
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("does not depend on argument order", () => {
    expect(contrastRatio("#001e44", "#ffffff")).toBeCloseTo(contrastRatio("#ffffff", "#001e44"), 6);
  });
});

describe("palette", () => {
  it("uses the exact colors from the design", () => {
    expect(PALETTE).toMatchObject({
      navy: "#001e44",
      blue: "#1e407c",
      pugh: "#96bee6",
      gold: "#e0b23a",
      red: "#c8102e",
      green: "#3f8f4a",
      paper: "#f5f7fa",
      ink: "#0d1b2e",
      muted: "#4a5a70",
      line: "#d8dfea",
      white: "#ffffff",
    });
  });

  it.each(TEXT_PAIRS)("$fg text on $bg meets WCAG AA", ({ fg, bg, large }) => {
    const ratio = contrastRatio(PALETTE[fg], PALETTE[bg]);
    expect(ratio).toBeGreaterThanOrEqual(large ? 3 : 4.5);
  });

  it("checks every text pairing the design uses", () => {
    const keys = TEXT_PAIRS.map((p) => `${p.fg}/${p.bg}`);
    for (const pair of [
      "white/navy", "white/blue", "pugh/navy", "gold/navy", "ink/paper", "ink/white",
      "muted/white", "muted/paper", "blue/white", "white/red", "navy/white",
    ]) {
      expect(keys).toContain(pair);
    }
  });

  it("never pairs gold text with a light background", () => {
    const bad = TEXT_PAIRS.filter((p) => p.fg === "gold" && (p.bg === "white" || p.bg === "paper"));
    expect(bad).toEqual([]);
  });

  it("has focus rings visible on navy and on white", () => {
    expect(contrastRatio(PALETTE.pugh, PALETTE.navy)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(PALETTE.blue, PALETTE.white)).toBeGreaterThanOrEqual(3);
  });
});
