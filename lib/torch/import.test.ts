import { beforeEach, describe, expect, it } from "vitest";
import type { Role } from "../auth/roles";
import { SqliteStore } from "../db/sqlite";
import type { User } from "../db/types";
import { confirmImport, previewImport, undoAttendanceImport } from "./import";

let store: SqliteStore;
let admin: User;

async function make(email: string, role: Role = "member"): Promise<User> {
  const r = await store.createUser({ name: `N ${email}`, email, passwordHash: "h", role, title: null });
  const { passwordHash: _p, ...user } = r;
  void _p;
  return user;
}

const ev = (over: Record<string, unknown> = {}) => ({ eventName: "GBM", eventDate: "2026-12-10", tokensEach: "1", ...over });
const csv = (...emails: string[]) => ["Name,Email", ...emails.map((e, i) => `P${i},${e}`)].join("\n");
const tokensOf = async (id: number) => (await store.findUserById(id))!.tokens;

beforeEach(async () => {
  store = new SqliteStore(":memory:");
  admin = await make("admin@psu.edu", "admin");
});

describe("permissions", () => {
  it("refuses members and officers", async () => {
    for (const role of ["member", "officer"] as Role[]) {
      const u = await make(`${role}@psu.edu`, role);
      expect(await previewImport(store, u, ev(), csv("a@psu.edu"))).toEqual({ ok: false, error: "forbidden" });
      expect(await confirmImport(store, u, ev(), [], {}, 1)).toEqual({ ok: false, error: "forbidden" });
      expect(await undoAttendanceImport(store, u, 1, 1)).toEqual({ ok: false, error: "forbidden" });
    }
    expect((await previewImport(store, admin, ev(), csv("a@psu.edu"))).ok).toBe(true);
  });
});

describe("event inputs", () => {
  it("validates event inputs", async () => {
    const err = async (over: Record<string, unknown>) => {
      const r = await previewImport(store, admin, ev(over), csv("a@psu.edu"));
      return r.ok ? "ok" : r.error;
    };
    expect(await err({ eventName: "" })).toBe("event_name");
    expect(await err({ eventName: "   " })).toBe("event_name");
    expect(await err({ eventName: "x".repeat(101) })).toBe("event_name");
    expect(await err({ eventDate: "2026-02-30" })).toBe("event_date");
    expect(await err({ eventDate: "12/09/2026" })).toBe("event_date");
    expect(await err({ eventDate: "2026-12-08" })).toBe("event_date");
    for (const t of ["0", "11", "1.5", "abc"]) expect(await err({ tokensEach: t })).toBe("tokens");
    const r = await previewImport(store, admin, ev({ tokensEach: "" }), csv("a@psu.edu"));
    expect(r.ok && r.event.tokensEach).toBe(1);
  });

  it("passes file errors through", async () => {
    const r = await previewImport(store, admin, ev(), "Name,Phone\nA,1");
    expect(r).toEqual({ ok: false, error: "no_email_column" });
  });
});

describe("preview", () => {
  it("marks credit, no_account and already_counted", async () => {
    const a = await make("a@psu.edu");
    const b = await make("b@psu.edu");
    await confirmImport(store, admin, ev({ eventName: "GBM " }), [{ email: b.email, name: "B" }], {}, 1);
    const r = await previewImport(store, admin, ev({ eventName: "gbm" }), csv(" A@PSU.edu ", "new@psu.edu", b.email));
    if (!r.ok) throw new Error(r.error);
    expect(r.rows.map((x) => x.status)).toEqual(["credit", "no_account", "already_counted"]);
    expect(r.rows[0].memberName).toBe(a.name);
    expect(r.counts).toEqual({ credit: 1, no_account: 1, already_counted: 1 });
  });

  it("matches extra emails", async () => {
    const a = await make("a@psu.edu");
    await store.addUserEmail(a.id, "a.personal@gmail.com");
    const r = await previewImport(store, admin, ev(), csv("a.personal@gmail.com"));
    expect(r.ok && r.rows[0]).toEqual({ email: "a.personal@gmail.com", name: "P0", status: "credit", memberName: a.name });
  });

  it("warns about a likely duplicate under another name", async () => {
    const emails = ["w@psu.edu", "x@psu.edu", "y@psu.edu", "z@psu.edu"];
    await confirmImport(store, admin, ev({ eventName: "General Body Meeting" }), emails.map((email) => ({ email, name: "" })), {}, 1);
    const r = await previewImport(store, admin, ev({ eventName: "GBM" }), csv(...emails));
    expect(r.ok && r.similar).toEqual({ eventName: "General Body Meeting", overlap: 100 });
    const none = await previewImport(store, admin, ev({ eventName: "GBM" }), csv("other@psu.edu"));
    expect(none.ok && none.similar).toBeNull();
  });
});

describe("confirm", () => {
  it("credits tokens and saves the rest", async () => {
    const a = await make("a@psu.edu");
    const r = await confirmImport(store, admin, ev({ tokensEach: "2" }), [{ email: a.email, name: "A" }, { email: "new@psu.edu", name: "N" }], {}, 1);
    expect(r.ok && r.summary.savedCount).toBe(1);
    expect(await tokensOf(a.id)).toBe(2);
  });

  it("applies a manual link and remembers it", async () => {
    const a = await make("a@psu.edu");
    const r = await confirmImport(store, admin, ev(), [{ email: "new@psu.edu", name: "N" }], { "new@psu.edu": a.id }, 1);
    expect(r.ok && r.summary.creditedCount).toBe(1);
    expect(await tokensOf(a.id)).toBe(1);
    expect((await store.findUserByAnyEmail("new@psu.edu"))?.id).toBe(a.id);
  });

  it("refuses a link to an email another member owns", async () => {
    const a = await make("a@psu.edu");
    const b = await make("b@psu.edu");
    await store.addUserEmail(b.id, "b.personal@gmail.com");
    // Linking only applies to rows with no account, so a matched row ignores the link.
    const r = await confirmImport(store, admin, ev(), [{ email: "b.personal@gmail.com", name: "B" }], { "b.personal@gmail.com": a.id }, 1);
    expect(await tokensOf(a.id)).toBe(0);
    expect(await tokensOf(b.id)).toBe(1);
    expect((await store.findUserByAnyEmail("b.personal@gmail.com"))?.id).toBe(b.id);
    expect(r.ok && r.linkErrors).toEqual([]);
  });

  it("ignores tampered rows", async () => {
    const a = await make("a@psu.edu");
    const r = await confirmImport(store, admin, ev(), [{ email: "x" }, { email: 5 }, "junk", null, { email: a.email, name: "A" }], { "new@psu.edu": 9999 }, 1);
    expect(r.ok && r.summary.creditedCount + r.summary.savedCount).toBe(1);
    expect(await confirmImport(store, admin, ev(), "not an array", {}, 1)).toEqual({ ok: true, summary: expect.anything(), linkErrors: [] });
    const many = Array.from({ length: 2001 }, (_, i) => ({ email: `p${i}@psu.edu`, name: "" }));
    expect(await confirmImport(store, admin, ev({ eventName: "Big" }), many, {}, 1)).toEqual({ ok: false, error: "too_many_rows" });
    const bad = await confirmImport(store, admin, ev({ eventName: "Other" }), [{ email: "new@psu.edu", name: "N" }], { "new@psu.edu": 9999 }, 1);
    expect(bad.ok && bad.linkErrors).toEqual(["new@psu.edu"]);
    expect(bad.ok && bad.summary.savedCount).toBe(1);
  });

  it("does not double count when confirmed twice", async () => {
    const a = await make("a@psu.edu");
    const rows = [{ email: a.email, name: "A" }];
    await confirmImport(store, admin, ev(), rows, {}, 1);
    const second = await confirmImport(store, admin, ev({ eventName: "  gbm" }), rows, {}, 2);
    expect(second.ok && second.summary.creditedCount).toBe(0);
    expect(await tokensOf(a.id)).toBe(1);
  });

  it("purges saved check-ins older than a year", async () => {
    await confirmImport(store, admin, ev(), [{ email: "old@psu.edu", name: "O" }], {}, 0);
    const later = 366 * 86400000;
    await confirmImport(store, admin, ev({ eventName: "Next" }), [], {}, later);
    expect(await store.countedEmails("gbm", "2026-12-10", ["old@psu.edu"])).toEqual(new Set());
  });
});

describe("one member under two emails", () => {
  it("credits a member once per event even with two emails, and undo takes it all back", async () => {
    const a = await make("a@psu.edu");
    await store.addUserEmail(a.id, "a.personal@gmail.com");
    const p = await previewImport(store, admin, ev(), csv(a.email, "a.personal@gmail.com"));
    expect(p.ok && p.rows.map((r) => r.status)).toEqual(["credit", "already_counted"]);
    const r = await confirmImport(store, admin, ev({ tokensEach: "2" }), [{ email: a.email, name: "A" }, { email: "a.personal@gmail.com", name: "A" }], {}, 1);
    expect(await tokensOf(a.id)).toBe(2);
    // A later import of the same event under the other email does not credit again.
    await confirmImport(store, admin, ev({ tokensEach: "2", eventName: "gbm!" }), [{ email: "a.personal@gmail.com", name: "A" }], {}, 2);
    expect(await tokensOf(a.id)).toBe(2);
    if (!r.ok) throw new Error(r.error);
    await undoAttendanceImport(store, admin, r.summary.id, 3);
    expect(await tokensOf(a.id)).toBe(0);
  });

  it("does not credit a member twice when a manual link points at someone already in the file", async () => {
    const a = await make("a@psu.edu");
    await confirmImport(store, admin, ev(), [{ email: a.email, name: "A" }, { email: "new@psu.edu", name: "N" }], { "new@psu.edu": a.id }, 1);
    expect(await tokensOf(a.id)).toBe(1);
  });
});

describe("undo", () => {
  it("returns tokens and reports not_found for a bad id", async () => {
    const a = await make("a@psu.edu");
    const r = await confirmImport(store, admin, ev({ tokensEach: "3" }), [{ email: a.email, name: "A" }], {}, 1);
    if (!r.ok) throw new Error(r.error);
    expect((await undoAttendanceImport(store, admin, r.summary.id, 2)).ok).toBe(true);
    expect(await tokensOf(a.id)).toBe(0);
    expect(await undoAttendanceImport(store, admin, r.summary.id, 3)).toEqual({ ok: false, error: "not_found" });
  });
});
