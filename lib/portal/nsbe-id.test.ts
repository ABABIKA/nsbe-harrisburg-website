import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SqliteStore } from "../db/sqlite";
import { saveNsbeId } from "./nsbe-id";

let store: SqliteStore;
const make = (email: string) =>
  store.createUser({ name: email, email, passwordHash: "h", role: "member", title: null });

beforeEach(() => {
  store = new SqliteStore(":memory:");
});

describe("NSBE ID", () => {
  it("is empty for a new member", async () => {
    const u = await make("a@psu.edu");
    expect(u.nsbeId).toBeNull();
    expect((await store.listUsers())[0].nsbeId).toBeNull();
  });

  it("saves the ID trimmed and in capitals", async () => {
    const u = await make("a@psu.edu");
    expect(await saveNsbeId(store, u.id, "  ab12345 ")).toEqual({ ok: true });
    expect((await store.findUserById(u.id))?.nsbeId).toBe("AB12345");
  });

  it("rejects empty, too short, too long, and odd characters", async () => {
    const u = await make("a@psu.edu");
    for (const bad of ["", "   ", "123", "1".repeat(21), "12345!", "12 345"]) {
      expect(await saveNsbeId(store, u.id, bad)).toEqual({ ok: false, error: "invalid" });
    }
    expect((await store.findUserById(u.id))?.nsbeId).toBeNull();
  });

  it("rejects an ID another member already saved", async () => {
    const a = await make("a@psu.edu");
    const b = await make("b@psu.edu");
    await saveNsbeId(store, a.id, "1234567");
    expect(await saveNsbeId(store, b.id, "1234567")).toEqual({ ok: false, error: "taken" });
    expect((await store.findUserById(b.id))?.nsbeId).toBeNull();
  });

  it("lets a member save their own ID again or change it", async () => {
    const a = await make("a@psu.edu");
    await saveNsbeId(store, a.id, "1234567");
    expect(await saveNsbeId(store, a.id, "1234567")).toEqual({ ok: true });
    expect(await saveNsbeId(store, a.id, "7654321")).toEqual({ ok: true });
    expect((await store.findUserById(a.id))?.nsbeId).toBe("7654321");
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
    const u = await s.findUserByEmail("old@psu.edu");
    expect(u?.nsbeId).toBeNull();
    expect(await saveNsbeId(s, u!.id, "1234567")).toEqual({ ok: true });
  });
});
