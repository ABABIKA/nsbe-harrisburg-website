import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PALETTE, contrastRatio } from "./palette";

describe("focus ring on navy sections", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const rule = css.split("\n").find((l) => l.includes("outline-color: var(--focus-dark)")) ?? "";

  it.each([".public-back", ".involved__content", ".public-section--dark", ".officer-cta", ".public-page__hero"])(
    "uses the light (Pugh) ring inside %s",
    (selector) => {
      expect(rule).toContain(selector);
    },
  );
});

describe("form field borders", () => {
  it.each(["components/auth/AuthForm.tsx", "components/portal/styles.ts"])(
    "%s uses a border that meets 3:1 on white",
    (file) => {
      const src = readFileSync(file, "utf8");
      expect(src).not.toContain("#9aa8bd");
      expect(src).toContain("border-[color:var(--ink-muted)]");
      expect(contrastRatio(PALETTE.muted, PALETTE.white)).toBeGreaterThanOrEqual(3);
    },
  );
});
