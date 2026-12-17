import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The NSBE-only palette was replaced by NSBE + Penn State (lib/design/palette.ts).
// This guard keeps the old colors from creeping back in.
const RETIRED = [
  "var(--nsbe-yellow)",
  "var(--nsbe-cream)",
  "var(--nsbe-black)",
  "var(--nsbe-focus)",
  "var(--border-light)",
  "#f4ec25",
  "#d53636",
  "#59b957",
  "#0a0a0a",
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

describe("retired colors", () => {
  it("are not used anywhere in app/ or components/", () => {
    const hits: string[] = [];
    for (const file of [...files("app"), ...files("components")]) {
      readFileSync(file, "utf8").split("\n").forEach((line, i) => {
        const lower = line.toLowerCase();
        for (const token of RETIRED) {
          if (lower.includes(token)) hits.push(`${file}:${i + 1} ${token}`);
        }
      });
    }
    expect(hits).toEqual([]);
  });
});
