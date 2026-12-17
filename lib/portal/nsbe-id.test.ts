import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SqliteStore } from "../db/sqlite";
import { saveNsbeId } from "./nsbe-id";

let store: SqliteStore;
const make = (email: string, role: "member" | "officer" | "admin" = "member") =>
  store.createUser({ name: email, email, passwordHash: "h", role, title: null });
let officer: Awaited<ReturnType<typeof make>>;

beforeEach(async () => {
  store = new SqliteStore(":memory:");
  officer = await make("torch@psu.edu", "officer");
});

describe("NSBE ID", () => {
  it("is empty for a new member", async () => {
    const u = await make("a@psu.edu");
    expect(u.nsbeId).toBeNull();
    expect((await store.listUsers()).every((m) => m.nsbeId === null)).toBe(true);
  });

  it("saves the ID trimmed and in capitals", async () => {
    const u = await make("a@psu.edu");
    expect(await saveNsbeId(store, officer, u.id, "  ab12345 ")).toEqual({ ok: true });
    expect((await store.findUserById(u.id))?.nsbeId).toBe("AB12345");
  });

  it("rejects too short, too long, and odd characters", async () => {
    const u = await make("a@psu.edu");
    for (const bad of ["123", "1".repeat(21), "12345!", "12 345"]) {
      expect(await saveNsbeId(store, officer, u.id, bad)).toEqual({ ok: false, error: "invalid" });
    }
    expect((await store.findUserById(u.id))?.nsbeId).toBeNull();
  });

  it("rejects an ID another member already saved", async () => {
    const a = await make("a@psu.edu");
    const b = await make("b@psu.edu");
    await saveNsbeId(store, officer, a.id, "1234567");
    expect(await saveNsbeId(store, officer, b.id, "1234567")).toEqual({ ok: false, error: "taken" });
    expect((await store.findUserById(b.id))?.nsbeId).toBeNull();
  });

  it("lets an officer save the same ID again or change it", async () => {
    const a = await make("a@psu.edu");
    await saveNsbeId(store, officer, a.id, "1234567");
    expect(await saveNsbeId(store, officer, a.id, "1234567")).toEqual({ ok: true });
    expect(await saveNsbeId(store, officer, a.id, "7654321")).toEqual({ ok: true });
    expect((await store.findUserById(a.id))?.nsbeId).toBe("7654321");
  });
});

describe("who can set it", () => {
  it("refuses a member, even for their own profile", async () => {
    const m = await make("m@psu.edu");
    expect(await saveNsbeId(store, m, m.id, "1234567")).toEqual({ ok: false, error: "forbidden" });
    expect((await store.findUserById(m.id))?.nsbeId).toBeNull();
  });

  it("lets an admin set it", async () => {
    const admin = await make("pres@psu.edu", "admin");
    const m = await make("m@psu.edu");
    expect(await saveNsbeId(store, admin, m.id, "1234567")).toEqual({ ok: true });
  });

  it("uses the role in the database, so a demoted officer is refused", async () => {
    const m = await make("m@psu.edu");
    await store.updateUser(officer.id, { role: "member" });
    expect(await saveNsbeId(store, officer, m.id, "1234567")).toEqual({ ok: false, error: "forbidden" });
  });

  it("clears the ID when the box is left empty", async () => {
    const m = await make("m@psu.edu");
    await saveNsbeId(store, officer, m.id, "1234567");
    expect(await saveNsbeId(store, officer, m.id, "  ")).toEqual({ ok: true });
    expect((await store.findUserById(m.id))?.nsbeId).toBeNull();
  });

  it("reports a member that does not exist", async () => {
    expect(await saveNsbeId(store, officer, 9999, "1234567")).toEqual({ ok: false, error: "not_found" });
  });
});

describe("existing databases", () => {
  let dir: string;
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("adds the NSBE ID column to a database made before it existed", async () => {
    dir = mkdtempSync(join(tmpdir(), "nsbe-"));
    const file = join(dir, "old.sqlite");
    const old = new DatabaseSync(file);
    old.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL, title TEXT,
      tokens INTEGER NOT NULL DEFAULT 0);
      INSERT INTO users (name, email, password_hash, role) VALUES ('Old', 'old@psu.edu', 'h', 'member');`);
    old.close();
    const s = new SqliteStore(file);
    try {
      const admin = await s.createUser({ name: "A", email: "a@psu.edu", passwordHash: "h", role: "admin", title: null });
      const u = await s.findUserByEmail("old@psu.edu");
      expect(u?.nsbeId).toBeNull();
      expect(await saveNsbeId(s, admin, u!.id, "1234567")).toEqual({ ok: true });
    } finally {
      s.close();
    }
  });
});
