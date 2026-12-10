import { beforeEach, describe, expect, it } from "vitest";
import { SqliteStore } from "./sqlite";
import { EmailTakenError, type NewImport, type User } from "./types";

let store: SqliteStore;

async function make(email: string, tokens = 0): Promise<User> {
  const r = await store.createUser({ name: email, email, passwordHash: "h", role: "member", title: null });
  if (tokens) await store.updateUser(r.id, { tokens });
  const { passwordHash: _p, ...user } = (await store.findUserById(r.id))!;
  void _p;
  return user;
}

function imp(over: Partial<NewImport> = {}): NewImport {
  return {
    eventName: "GBM",
    eventKey: "gbm",
    eventDate: "2026-12-10",
    tokensEach: 2,
    importedBy: 1,
    createdAt: 1000,
    rows: [],
    ...over,
  };
}

const tokensOf = async (id: number) => (await store.findUserById(id))!.tokens;

beforeEach(() => {
  store = new SqliteStore(":memory:");
});

describe("attendance store", () => {
  it("applyImport credits matched users and saves the rest", async () => {
    const a = await make("a@psu.edu", 3);
    const s = await store.applyImport(
      imp({ importedBy: a.id, rows: [{ email: a.email, name: "A", userId: a.id }, { email: "new@psu.edu", name: "N", userId: null }] }),
    );
    expect(await tokensOf(a.id)).toBe(5);
    expect(s.creditedCount).toBe(1);
    expect(s.savedCount).toBe(1);
    expect(s.importedByName).toBe("a@psu.edu");
  });

  it("countedEmails finds emails already imported for the same event", async () => {
    const a = await make("a@psu.edu");
    await store.applyImport(imp({ importedBy: a.id, rows: [{ email: a.email, name: "A", userId: a.id }] }));
    expect(await store.countedEmails("gbm", "2026-12-10", [a.email, "x@psu.edu"])).toEqual(new Set([a.email]));
    expect(await store.countedEmails("gbm", "2026-12-11", [a.email])).toEqual(new Set());
  });

  it("applyImport rejects a duplicate email for the same event", async () => {
    const a = await make("a@psu.edu");
    const row = { email: a.email, name: "A", userId: a.id };
    await store.applyImport(imp({ importedBy: a.id, rows: [row] }));
    await expect(store.applyImport(imp({ importedBy: a.id, rows: [row] }))).rejects.toThrow();
    expect(await tokensOf(a.id)).toBe(2);
    expect((await store.listImports()).length).toBe(1);
  });

  it("undoImport takes tokens back but never below zero", async () => {
    const a = await make("a@psu.edu");
    const s = await store.applyImport(imp({ importedBy: a.id, rows: [{ email: a.email, name: "A", userId: a.id }] }));
    await store.updateUser(a.id, { tokens: 1 });
    const u = await store.undoImport(s.id, 5000);
    expect(await tokensOf(a.id)).toBe(0);
    expect(u?.undoneAt).toBe(5000);
    expect(await store.countedEmails("gbm", "2026-12-10", [a.email])).toEqual(new Set());
  });

  it("undoImport returns null the second time", async () => {
    const a = await make("a@psu.edu");
    const s = await store.applyImport(imp({ importedBy: a.id }));
    expect(await store.undoImport(s.id, 1)).not.toBeNull();
    expect(await store.undoImport(s.id, 2)).toBeNull();
    expect(await store.undoImport(999, 2)).toBeNull();
  });

  it("findUserByAnyEmail and addUserEmail", async () => {
    const a = await make("a@psu.edu");
    const b = await make("b@psu.edu");
    await store.addUserEmail(a.id, "A.Personal@gmail.com");
    expect((await store.findUserByAnyEmail("a.personal@gmail.com"))?.id).toBe(a.id);
    expect((await store.findUserByAnyEmail("b@psu.edu"))?.id).toBe(b.id);
    await expect(store.addUserEmail(a.id, b.email)).rejects.toBeInstanceOf(EmailTakenError);
    await expect(store.addUserEmail(b.id, "a.personal@gmail.com")).rejects.toBeInstanceOf(EmailTakenError);
  });

  it("createUser refuses an email already linked to another member", async () => {
    const a = await make("a@psu.edu");
    await store.addUserEmail(a.id, "linked@psu.edu");
    await expect(make("Linked@psu.edu")).rejects.toBeInstanceOf(EmailTakenError);
  });

  it("creditSavedCheckins credits saved rows once", async () => {
    const a = await make("a@psu.edu");
    await store.applyImport(imp({ importedBy: a.id, tokensEach: 3, rows: [{ email: "new@psu.edu", name: "N", userId: null }] }));
    const n = await make("new@psu.edu");
    expect(await store.creditSavedCheckins(n.id, "new@psu.edu")).toBe(3);
    expect(await tokensOf(n.id)).toBe(3);
    expect(await store.creditSavedCheckins(n.id, "new@psu.edu")).toBe(0);
  });

  it("listAttendanceForUser skips undone imports", async () => {
    const a = await make("a@psu.edu");
    const row = { email: a.email, name: "A", userId: a.id };
    await store.applyImport(imp({ importedBy: a.id, rows: [row] }));
    const s2 = await store.applyImport(imp({ importedBy: a.id, eventName: "Social", eventKey: "social", eventDate: "2026-12-12", rows: [row] }));
    expect(await store.listAttendanceForUser(a.id)).toEqual([
      { eventName: "Social", eventDate: "2026-12-12", tokens: 2 },
      { eventName: "GBM", eventDate: "2026-12-10", tokens: 2 },
    ]);
    await store.undoImport(s2.id, 1);
    expect(await store.listAttendanceForUser(a.id)).toEqual([{ eventName: "GBM", eventDate: "2026-12-10", tokens: 2 }]);
  });

  it("purgeUncreditedBefore deletes only old uncredited rows", async () => {
    const a = await make("a@psu.edu");
    await store.applyImport(imp({ importedBy: a.id, createdAt: 100, rows: [{ email: "old@psu.edu", name: "O", userId: null }, { email: a.email, name: "A", userId: a.id }] }));
    await store.applyImport(imp({ importedBy: a.id, eventKey: "late", createdAt: 900, rows: [{ email: "new@psu.edu", name: "N", userId: null }] }));
    expect(await store.purgeUncreditedBefore(500)).toBe(1);
    expect(await store.countedEmails("gbm", "2026-12-10", ["old@psu.edu", a.email])).toEqual(new Set([a.email]));
    expect(await store.countedEmails("late", "2026-12-10", ["new@psu.edu"])).toEqual(new Set(["new@psu.edu"]));
  });
});
