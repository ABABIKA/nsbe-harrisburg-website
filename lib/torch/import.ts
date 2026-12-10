import { can } from "../auth/roles";
import type { ImportSummary, Store, User } from "../db/types";
import { eventKey, isEmail, MAX_ROWS, readCheckins } from "./checkins";

import { IMPORT_START_DATE, SAVED_CHECKIN_DAYS } from "./rules";

export { IMPORT_START_DATE, SAVED_CHECKIN_DAYS };
const DAY_MS = 86400000;
const MAX_NAME = 100;

export type RowStatus = "credit" | "no_account" | "already_counted";

export interface PreviewRow {
  email: string;
  name: string;
  status: RowStatus;
  memberName: string | null;
}

export interface EventInput {
  eventName: unknown;
  eventDate: unknown;
  tokensEach: unknown;
}

export type ImportError =
  | "forbidden"
  | "event_name"
  | "event_date"
  | "tokens"
  | "empty"
  | "no_email_column"
  | "too_many_rows"
  | "not_found";

interface ValidEvent {
  eventName: string;
  eventDate: string;
  tokensEach: number;
}

export type PreviewResult =
  | {
      ok: true;
      event: ValidEvent;
      rows: PreviewRow[];
      skipped: number;
      counts: Record<RowStatus, number>;
      similar: { eventName: string; overlap: number } | null;
    }
  | { ok: false; error: ImportError };

export type ConfirmResult =
  | { ok: true; summary: ImportSummary; linkErrors: string[] }
  | { ok: false; error: ImportError };

// Permission comes from the role stored now, not the actor object passed in.
async function allowed(store: Store, actor: User): Promise<boolean> {
  const current = await store.findUserById(actor.id);
  return current !== null && can(current.role, "import_attendance");
}

function validDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function checkEvent(e: EventInput): ValidEvent | ImportError {
  const eventName = (typeof e.eventName === "string" ? e.eventName : "").trim();
  if (eventName.length < 1 || eventName.length > MAX_NAME) return "event_name";
  const eventDate = typeof e.eventDate === "string" ? e.eventDate.trim() : "";
  if (!validDate(eventDate) || eventDate < IMPORT_START_DATE) return "event_date";
  const rawTokens = typeof e.tokensEach === "string" ? e.tokensEach.trim() : e.tokensEach;
  const tokensEach = rawTokens === "" || rawTokens === undefined ? 1 : Number(rawTokens);
  if (!Number.isInteger(tokensEach) || tokensEach < 1 || tokensEach > 10) return "tokens";
  return { eventName, eventDate, tokensEach };
}

async function classify(store: Store, event: ValidEvent, rows: { email: string; name: string }[]) {
  const key = eventKey(event.eventName);
  const counted = await store.countedEmails(key, event.eventDate, rows.map((r) => r.email));
  // A member counts once per event, whichever of their emails shows up.
  const creditedMembers = await store.creditedUserIds(key, event.eventDate);
  const out: (PreviewRow & { userId: number | null })[] = [];
  for (const r of rows) {
    const member = await store.findUserByAnyEmail(r.email);
    let status: RowStatus;
    if (counted.has(r.email) || (member && creditedMembers.has(member.id))) status = "already_counted";
    else if (member) {
      status = "credit";
      creditedMembers.add(member.id);
    } else status = "no_account";
    out.push({ ...r, status, memberName: member?.name ?? null, userId: member?.id ?? null });
  }
  return { key, rows: out, creditedMembers };
}

export async function previewImport(
  store: Store,
  actor: User,
  eventInput: EventInput,
  csvText: string,
): Promise<PreviewResult> {
  if (!(await allowed(store, actor))) return { ok: false, error: "forbidden" };
  const event = checkEvent(eventInput);
  if (typeof event === "string") return { ok: false, error: event };
  const read = readCheckins(csvText);
  if (!read.ok) return { ok: false, error: read.error };

  const { key, rows } = await classify(store, event, read.rows);
  const counts: Record<RowStatus, number> = { credit: 0, no_account: 0, already_counted: 0 };
  for (const r of rows) counts[r.status]++;

  // Same date, different name, mostly the same people: probably the same event.
  let similar: { eventName: string; overlap: number } | null = null;
  const emails = new Set(read.rows.map((r) => r.email));
  if (emails.size > 0) {
    for (const other of await store.importsOnDate(event.eventDate)) {
      if (eventKey(other.eventName) === key) continue;
      const shared = other.emails.filter((e) => emails.has(e)).length;
      const overlap = Math.round((shared / emails.size) * 100);
      if (overlap > 50 && (!similar || overlap > similar.overlap)) similar = { eventName: other.eventName, overlap };
    }
  }

  return {
    ok: true,
    event,
    rows: rows.map(({ userId: _u, ...r }) => (void _u, r)),
    skipped: read.skipped,
    counts,
    similar,
  };
}

// Rows come back from a hidden form field, so treat them as untrusted.
function cleanRows(rows: unknown): { email: string; name: string }[] | "too_many_rows" {
  if (!Array.isArray(rows)) return [];
  if (rows.length > MAX_ROWS) return "too_many_rows";
  const seen = new Set<string>();
  const out: { email: string; name: string }[] = [];
  for (const r of rows) {
    if (typeof r !== "object" || r === null) continue;
    const rec = r as Record<string, unknown>;
    if (typeof rec.email !== "string") continue;
    const email = rec.email.trim().toLowerCase();
    if (!isEmail(email) || seen.has(email)) continue;
    seen.add(email);
    out.push({ email, name: (typeof rec.name === "string" ? rec.name : "").trim().slice(0, MAX_NAME) });
  }
  return out;
}

export async function confirmImport(
  store: Store,
  actor: User,
  eventInput: EventInput,
  rows: unknown,
  links: Record<string, number>,
  now: number,
): Promise<ConfirmResult> {
  if (!(await allowed(store, actor))) return { ok: false, error: "forbidden" };
  const event = checkEvent(eventInput);
  if (typeof event === "string") return { ok: false, error: event };
  const clean = cleanRows(rows);
  if (clean === "too_many_rows") return { ok: false, error: clean };

  const { key, rows: classified, creditedMembers } = await classify(store, event, clean);
  const linkErrors: string[] = [];
  const toSave: { email: string; name: string; userId: number | null }[] = [];
  for (const r of classified) {
    if (r.status === "already_counted") continue;
    let userId = r.userId;
    const linkTo = links[r.email];
    if (r.status === "no_account" && linkTo !== undefined) {
      const member = Number.isInteger(linkTo) ? await store.findUserById(linkTo) : null;
      try {
        if (!member) throw new Error("no member");
        await store.addUserEmail(member.id, r.email);
        // Linked to someone already credited for this event: remember the
        // email, but don't credit them twice.
        if (!creditedMembers.has(member.id)) {
          userId = member.id;
          creditedMembers.add(member.id);
        }
      } catch {
        linkErrors.push(r.email);
      }
    }
    toSave.push({ email: r.email, name: r.name, userId });
  }

  await store.purgeUncreditedBefore(now - SAVED_CHECKIN_DAYS * DAY_MS);
  const summary = await store.applyImport({
    eventName: event.eventName,
    eventKey: key,
    eventDate: event.eventDate,
    tokensEach: event.tokensEach,
    importedBy: actor.id,
    createdAt: now,
    rows: toSave,
  });
  return { ok: true, summary, linkErrors };
}

export async function undoAttendanceImport(
  store: Store,
  actor: User,
  importId: number,
  now: number,
): Promise<{ ok: true; summary: ImportSummary } | { ok: false; error: "forbidden" | "not_found" }> {
  if (!(await allowed(store, actor))) return { ok: false, error: "forbidden" };
  const summary = await store.undoImport(importId, now);
  return summary ? { ok: true, summary } : { ok: false, error: "not_found" };
}
