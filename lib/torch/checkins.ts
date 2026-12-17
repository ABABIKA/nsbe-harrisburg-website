import { normalizeEmail, validEmail } from "../auth/accounts";

export interface Checkin {
  email: string;
  name: string;
}

export type ReadResult =
  | { ok: true; rows: Checkin[]; skipped: number }
  | { ok: false; error: "empty" | "no_email_column" | "too_many_rows" };

export const MAX_ROWS = 2000;

export function isEmail(value: string): boolean {
  return validEmail(value) && !/\s/.test(value);
}

// "General Body-Meeting!" and "general body meeting" are the same event.
export function eventKey(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// RFC 4180: quoted fields may hold commas, line breaks and doubled quotes.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

export function readCheckins(text: string): ReadResult {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  if (rows.length === 0) return { ok: false, error: "empty" };

  const headerAt = rows.findIndex((r) => r.some((c) => c.toLowerCase().includes("email")));
  if (headerAt === -1) return { ok: false, error: "no_email_column" };
  const header = rows[headerAt].map((c) => c.trim().toLowerCase());
  const data = rows.slice(headerAt + 1);
  if (data.length > MAX_ROWS) return { ok: false, error: "too_many_rows" };

  const emailCol = header.findIndex((c) => c.includes("email"));
  const nameCol = header.findIndex((c) => c === "name" || c.includes("full name"));
  const firstCol = header.findIndex((c) => c.includes("first"));
  const lastCol = header.findIndex((c) => c.includes("last"));
  const cell = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");

  const seen = new Set<string>();
  const out: Checkin[] = [];
  let skipped = 0;
  for (const r of data) {
    const email = normalizeEmail(cell(r, emailCol));
    if (!isEmail(email)) {
      skipped++;
      continue;
    }
    if (seen.has(email)) continue;
    seen.add(email);
    const name =
      nameCol >= 0
        ? cell(r, nameCol)
        : [cell(r, firstCol), cell(r, lastCol)].filter(Boolean).join(" ");
    out.push({ email, name });
  }
  return { ok: true, rows: out, skipped };
}
