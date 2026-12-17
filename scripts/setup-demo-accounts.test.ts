import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { signIn } from "../lib/auth/accounts";
import { SqliteStore } from "../lib/db/sqlite";
import { setupDemoAccounts } from "./setup-demo-accounts";

const passwordEnv = [
  "NSBE_DEMO_MEMBER_PASSWORD",
  "NSBE_DEMO_OFFICER_PASSWORD",
  "NSBE_DEMO_PRESIDENT_PASSWORD",
  "NSBE_DEMO_VP_PASSWORD",
] as const;
const values = [
  "LocalDemoMember-2026",
  "LocalDemoOfficer-2026",
  "LocalDemoPresident-2026",
  "LocalDemoVicePresident-2026",
];
const expected = [
  ["Demo Member", "demo.member@nsbeharrisburg.test", "member", null],
  ["Demo Officer", "demo.officer@nsbeharrisburg.test", "officer", "Secretary"],
  ["Demo President", "demo.president@nsbeharrisburg.test", "admin", "President"],
  ["Demo Vice President", "demo.vp@nsbeharrisburg.test", "admin", "Vice President"],
] as const;

describe("setupDemoAccounts", () => {
  let directory: string;
  let databaseFile: string;
  let previousDatabase: string | undefined;
  let previousPasswords: (string | undefined)[];

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), "nsbe-demo-accounts-"));
    databaseFile = join(directory, "demo.sqlite");
    previousDatabase = process.env.DATABASE_FILE;
    previousPasswords = passwordEnv.map((key) => process.env[key]);
    process.env.DATABASE_FILE = databaseFile;
    passwordEnv.forEach((key, index) => { process.env[key] = values[index]; });
  });

  afterEach(async () => {
    if (previousDatabase === undefined) delete process.env.DATABASE_FILE;
    else process.env.DATABASE_FILE = previousDatabase;
    passwordEnv.forEach((key, index) => {
      const previous = previousPasswords[index];
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
    await rm(directory, { recursive: true, force: true });
  });

  it("creates the four exact accounts, then leaves existing account data unchanged on rerun", async () => {
    await setupDemoAccounts();
    const store = new SqliteStore(databaseFile);
    try {
      const users = await Promise.all(expected.map(([, email]) => store.findUserByEmail(email)));
      expect(users.map((user) => user && [user.name, user.email, user.role, user.title])).toEqual(expected);
      expect((await signIn(store, { email: expected[0][1], password: values[0] })).ok).toBe(true);

      const member = users[0]!;
      await store.updateUser(member.id, { tokens: 37, title: "Locally customized" });
      await setupDemoAccounts();

      expect(await store.listUsers()).toHaveLength(4);
      const unchangedMember = await store.findUserByEmail(expected[0][1]);
      expect(unchangedMember?.tokens).toBe(37);
      expect(unchangedMember?.title).toBe("Locally customized");
      expect((await signIn(store, { email: expected[0][1], password: values[0] })).ok).toBe(true);
    } finally {
      store.close();
    }
  });
});
