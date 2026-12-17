// Create the four local demo accounts used for member, officer, and admin demos.
// Supply passwords through .env.local; this script never changes existing users.
import assert from "node:assert/strict";
import { loadEnvConfig } from "@next/env";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hashPassword, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from "../lib/auth/password";
import { createAdmin } from "./create-admin";
import type { Role } from "../lib/auth/roles";
import { SqliteStore } from "../lib/db/sqlite";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));

const demoAccounts = [
  { name: "Demo Member", email: "demo.member@nsbeharrisburg.test", role: "member" as Role, title: null, passwordKey: "NSBE_DEMO_MEMBER_PASSWORD" },
  { name: "Demo Officer", email: "demo.officer@nsbeharrisburg.test", role: "officer" as Role, title: "Secretary", passwordKey: "NSBE_DEMO_OFFICER_PASSWORD" },
  { name: "Demo President", email: "demo.president@nsbeharrisburg.test", role: "admin" as Role, title: "President", passwordKey: "NSBE_DEMO_PRESIDENT_PASSWORD" },
  { name: "Demo Vice President", email: "demo.vp@nsbeharrisburg.test", role: "admin" as Role, title: "Vice President", passwordKey: "NSBE_DEMO_VP_PASSWORD" },
];

export async function setupDemoAccounts() {
  // Use Next.js environment-file precedence so local .env.local values are honored.
  loadEnvConfig(projectRoot, process.env.NODE_ENV !== "production");
  const databaseFile = process.env.DATABASE_FILE;
  assert.ok(databaseFile, "DATABASE_FILE must be set (usually in .env.local).");

  const accounts = demoAccounts.map((account) => {
    const password = process.env[account.passwordKey];
    assert.ok(password, `Set ${account.passwordKey} in .env.local before running this script.`);
    assert.ok(
      password.length >= MIN_PASSWORD_LENGTH && password.length <= MAX_PASSWORD_LENGTH,
      `${account.passwordKey} must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters.`,
    );
    return { ...account, password };
  });

  const store = new SqliteStore(databaseFile);
  try {
    let created = 0;
    let unchanged = 0;
    for (const account of accounts) {
      const existing = await store.findUserByEmail(account.email);
      if (existing) {
        console.log(`Unchanged existing account: ${account.email}`);
        unchanged++;
        continue;
      }

      if (account.role === "admin") {
        await createAdmin(store, {
          name: account.name,
          email: account.email,
          password: account.password,
          title: account.title!,
        });
      } else {
        await store.createUser({
          name: account.name,
          email: account.email,
          passwordHash: await hashPassword(account.password),
          role: account.role,
          title: account.title,
        });
      }
      console.log(`Created ${account.role} account: ${account.email}`);
      created++;
    }
    console.log(`Demo account setup complete (${created} created, ${unchanged} left unchanged).`);
  } finally {
    store.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  setupDemoAccounts().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
