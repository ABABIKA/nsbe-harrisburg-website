import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Role } from "../auth/roles";
import {
  EmailTakenError,
  NsbeIdTakenError,
  type AnnouncementRecord,
  type AttendedEvent,
  type ImportSummary,
  type NewImport,
  type NewUser,
  type User,
  type Store,
  type StoredSession,
  type UserPatch,
  type UserRecord,
} from "./types";

interface Row {
  id: number;
  name: string;
  email: string;
  role: Role;
  title: string | null;
  tokens: number;
  nsbe_id: string | null;
  password_hash: string;
}

const clean = (email: string) => email.trim().toLowerCase();

function toRecord(row: Row): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    title: row.title,
    tokens: row.tokens,
    nsbeId: row.nsbe_id ?? null,
    passwordHash: row.password_hash,
  };
}

interface AnnouncementRow {
  id: number;
  author_id: number;
  author_name: string;
  author_role: Role;
  author_title: string | null;
  title: string;
  body: string;
  pinned: number;
  created_at: number;
}

const ANNOUNCEMENT_SELECT = `
  SELECT a.id, a.author_id, u.name AS author_name, u.role AS author_role,
         u.title AS author_title, a.title, a.body, a.pinned, a.created_at
  FROM announcements a JOIN users u ON u.id = a.author_id`;

function toAnnouncement(r: AnnouncementRow): AnnouncementRecord {
  return {
    id: r.id,
    authorId: r.author_id,
    authorName: r.author_name,
    authorRole: r.author_role,
    authorTitle: r.author_title,
    title: r.title,
    body: r.body,
    pinned: r.pinned === 1,
    createdAt: r.created_at,
  };
}

interface ImportRow {
  id: number;
  event_name: string;
  event_date: string;
  tokens_each: number;
  imported_by_name: string;
  created_at: number;
  undone_at: number | null;
  credited_count: number;
  saved_count: number;
}

const IMPORT_SELECT = `
  SELECT i.id, i.event_name, i.event_date, i.tokens_each, u.name AS imported_by_name,
         i.created_at, i.undone_at, i.credited_count, i.saved_count
  FROM attendance_imports i JOIN users u ON u.id = i.imported_by`;

function toImport(r: ImportRow): ImportSummary {
  return {
    id: r.id,
    eventName: r.event_name,
    eventDate: r.event_date,
    tokensEach: r.tokens_each,
    importedByName: r.imported_by_name,
    createdAt: r.created_at,
    undoneAt: r.undone_at,
    creditedCount: r.credited_count,
    savedCount: r.saved_count,
  };
}

export class SqliteStore implements Store {
  private db: DatabaseSync;

  constructor(file: string) {
    if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
    this.db = new DatabaseSync(file);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        title TEXT,
        tokens INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        expires_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_id INTEGER NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        pinned INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS user_emails (
        email TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id)
      );
      CREATE TABLE IF NOT EXISTS attendance_imports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_name TEXT NOT NULL,
        event_key TEXT NOT NULL,
        event_date TEXT NOT NULL,
        tokens_each INTEGER NOT NULL,
        imported_by INTEGER NOT NULL REFERENCES users(id),
        created_at INTEGER NOT NULL,
        undone_at INTEGER,
        credited_count INTEGER NOT NULL DEFAULT 0,
        saved_count INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        import_id INTEGER NOT NULL REFERENCES attendance_imports(id),
        event_key TEXT NOT NULL,
        event_date TEXT NOT NULL,
        email TEXT NOT NULL,
        name TEXT NOT NULL,
        credited_user_id INTEGER REFERENCES users(id),
        UNIQUE (event_key, event_date, email)
      );
    `);
    // Databases made before NSBE IDs existed get the column added.
    const cols = this.db.prepare("PRAGMA table_info(users)").all() as unknown as { name: string }[];
    if (!cols.some((c) => c.name === "nsbe_id")) {
      this.db.exec("ALTER TABLE users ADD COLUMN nsbe_id TEXT");
    }
    this.db.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_nsbe_id ON users(nsbe_id)");
  }

  close(): void {
    this.db.close();
  }

  async setNsbeId(userId: number, nsbeId: string | null): Promise<void> {
    try {
      this.db.prepare("UPDATE users SET nsbe_id = ? WHERE id = ?").run(nsbeId, userId);
    } catch (err) {
      if (err instanceof Error && /UNIQUE/i.test(err.message)) throw new NsbeIdTakenError();
      throw err;
    }
  }

  async createUser(input: NewUser): Promise<UserRecord> {
    // An email an admin linked to a member belongs to that member.
    const linked = this.db.prepare("SELECT 1 FROM user_emails WHERE email = ?").get(clean(input.email));
    if (linked !== undefined) throw new EmailTakenError();
    try {
      const result = this.db
        .prepare(
          "INSERT INTO users (name, email, password_hash, role, title) VALUES (?, ?, ?, ?, ?)",
        )
        .run(input.name, clean(input.email), input.passwordHash, input.role, input.title);
      return (await this.findUserById(Number(result.lastInsertRowid)))!;
    } catch (err) {
      if (err instanceof Error && /UNIQUE/i.test(err.message)) {
        throw new EmailTakenError();
      }
      throw err;
    }
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(clean(email)) as unknown as Row | undefined;
    return row ? toRecord(row) : null;
  }

  async findUserById(id: number): Promise<UserRecord | null> {
    const row = this.db
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(id) as unknown as Row | undefined;
    return row ? toRecord(row) : null;
  }

  async updateUser(id: number, patch: UserPatch): Promise<UserRecord | null> {
    const current = await this.findUserById(id);
    if (!current) return null;
    const next = {
      role: patch.role ?? current.role,
      title: patch.title === undefined ? current.title : patch.title,
      tokens: patch.tokens ?? current.tokens,
      passwordHash: patch.passwordHash ?? current.passwordHash,
    };
    this.db
      .prepare(
        "UPDATE users SET role = ?, title = ?, tokens = ?, password_hash = ? WHERE id = ?",
      )
      .run(next.role, next.title, next.tokens, next.passwordHash, id);
    return this.findUserById(id);
  }

  async countUsersWithRole(role: Role): Promise<number> {
    const row = this.db
      .prepare("SELECT COUNT(*) AS n FROM users WHERE role = ?")
      .get(role) as unknown as { n: number };
    return row.n;
  }

  async listUsers(search?: string): Promise<User[]> {
    const term = (search ?? "").trim().toLowerCase();
    // Escape LIKE wildcards so "%" and "_" are searched literally.
    const like = `%${term.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    const rows = (
      term
        ? this.db
            .prepare(
              "SELECT * FROM users WHERE lower(name) LIKE ? ESCAPE '\\' OR lower(email) LIKE ? ESCAPE '\\' ORDER BY name COLLATE NOCASE",
            )
            .all(like, like)
        : this.db.prepare("SELECT * FROM users ORDER BY name COLLATE NOCASE").all()
    ) as unknown as Row[];
    return rows.map((row) => {
      const { passwordHash: _unused, ...user } = toRecord(row);
      void _unused;
      return user;
    });
  }

  async createSession(input: {
    tokenHash: string;
    userId: number;
    expiresAt: number;
  }): Promise<void> {
    this.db
      .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .run(input.tokenHash, input.userId, input.expiresAt);
  }

  async findSession(tokenHash: string): Promise<StoredSession | null> {
    const row = this.db
      .prepare("SELECT user_id, expires_at FROM sessions WHERE token_hash = ?")
      .get(tokenHash) as unknown as { user_id: number; expires_at: number } | undefined;
    return row ? { userId: row.user_id, expiresAt: row.expires_at } : null;
  }

  async deleteSession(tokenHash: string): Promise<void> {
    this.db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
  }

  async deleteSessionsForUser(userId: number): Promise<void> {
    this.db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  }

  async createAnnouncement(input: {
    authorId: number;
    title: string;
    body: string;
    pinned: boolean;
    createdAt?: number;
  }): Promise<AnnouncementRecord> {
    const result = this.db
      .prepare(
        "INSERT INTO announcements (author_id, title, body, pinned, created_at) VALUES (?, ?, ?, ?, ?)",
      )
      .run(input.authorId, input.title, input.body, input.pinned ? 1 : 0, input.createdAt ?? Date.now());
    return (await this.findAnnouncement(Number(result.lastInsertRowid)))!;
  }

  async listAnnouncements(): Promise<AnnouncementRecord[]> {
    const rows = this.db
      .prepare(`${ANNOUNCEMENT_SELECT} ORDER BY a.pinned DESC, a.created_at DESC, a.id DESC`)
      .all() as unknown as AnnouncementRow[];
    return rows.map(toAnnouncement);
  }

  async findAnnouncement(id: number): Promise<AnnouncementRecord | null> {
    const row = this.db
      .prepare(`${ANNOUNCEMENT_SELECT} WHERE a.id = ?`)
      .get(id) as unknown as AnnouncementRow | undefined;
    return row ? toAnnouncement(row) : null;
  }

  async setAnnouncementPinned(id: number, pinned: boolean): Promise<AnnouncementRecord | null> {
    this.db.prepare("UPDATE announcements SET pinned = ? WHERE id = ?").run(pinned ? 1 : 0, id);
    return this.findAnnouncement(id);
  }

  async deleteAnnouncement(id: number): Promise<void> {
    this.db.prepare("DELETE FROM announcements WHERE id = ?").run(id);
  }

  // Runs fn inside one SQLite transaction; any throw rolls everything back.
  private transaction<T>(fn: () => T): T {
    this.db.exec("BEGIN");
    try {
      const out = fn();
      this.db.exec("COMMIT");
      return out;
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  async findUserByAnyEmail(email: string): Promise<UserRecord | null> {
    const direct = await this.findUserByEmail(email);
    if (direct) return direct;
    const row = this.db
      .prepare("SELECT user_id FROM user_emails WHERE email = ?")
      .get(clean(email)) as unknown as { user_id: number } | undefined;
    return row ? this.findUserById(row.user_id) : null;
  }

  async addUserEmail(userId: number, email: string): Promise<void> {
    const e = clean(email);
    if (await this.findUserByAnyEmail(e)) throw new EmailTakenError();
    this.db.prepare("INSERT INTO user_emails (email, user_id) VALUES (?, ?)").run(e, userId);
  }

  async countedEmails(eventKey: string, eventDate: string, emails: string[]): Promise<Set<string>> {
    const stmt = this.db.prepare(
      "SELECT 1 FROM attendance WHERE event_key = ? AND event_date = ? AND email = ?",
    );
    return new Set(emails.filter((e) => stmt.get(eventKey, eventDate, clean(e)) !== undefined));
  }

  async creditedUserIds(eventKey: string, eventDate: string): Promise<Set<number>> {
    const rows = this.db
      .prepare(
        "SELECT DISTINCT credited_user_id AS id FROM attendance WHERE event_key = ? AND event_date = ? AND credited_user_id IS NOT NULL",
      )
      .all(eventKey, eventDate) as unknown as { id: number }[];
    return new Set(rows.map((r) => r.id));
  }

  async importsOnDate(eventDate: string): Promise<{ id: number; eventName: string; emails: string[] }[]> {
    const imports = this.db
      .prepare("SELECT id, event_name FROM attendance_imports WHERE event_date = ? AND undone_at IS NULL")
      .all(eventDate) as unknown as { id: number; event_name: string }[];
    const emails = this.db.prepare("SELECT email FROM attendance WHERE import_id = ?");
    return imports.map((i) => ({
      id: i.id,
      eventName: i.event_name,
      emails: (emails.all(i.id) as unknown as { email: string }[]).map((r) => r.email),
    }));
  }

  private findImport(id: number): ImportSummary | null {
    const row = this.db
      .prepare(`${IMPORT_SELECT} WHERE i.id = ?`)
      .get(id) as unknown as ImportRow | undefined;
    return row ? toImport(row) : null;
  }

  async applyImport(input: NewImport): Promise<ImportSummary> {
    const id = this.transaction(() => {
      const credited = input.rows.filter((r) => r.userId !== null).length;
      const res = this.db
        .prepare(
          `INSERT INTO attendance_imports (event_name, event_key, event_date, tokens_each, imported_by, created_at, credited_count, saved_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(input.eventName, input.eventKey, input.eventDate, input.tokensEach, input.importedBy, input.createdAt, credited, input.rows.length - credited);
      const importId = Number(res.lastInsertRowid);
      const addRow = this.db.prepare(
        "INSERT INTO attendance (import_id, event_key, event_date, email, name, credited_user_id) VALUES (?, ?, ?, ?, ?, ?)",
      );
      const addTokens = this.db.prepare("UPDATE users SET tokens = tokens + ? WHERE id = ?");
      for (const r of input.rows) {
        addRow.run(importId, input.eventKey, input.eventDate, clean(r.email), r.name, r.userId);
        if (r.userId !== null) addTokens.run(input.tokensEach, r.userId);
      }
      return importId;
    });
    return this.findImport(id)!;
  }

  async undoImport(id: number, now: number): Promise<ImportSummary | null> {
    const current = this.findImport(id);
    if (!current || current.undoneAt !== null) return null;
    this.transaction(() => {
      this.db
        .prepare(
          `UPDATE users SET tokens = MAX(0, tokens - ?)
           WHERE id IN (SELECT credited_user_id FROM attendance WHERE import_id = ? AND credited_user_id IS NOT NULL)`,
        )
        .run(current.tokensEach, id);
      this.db.prepare("DELETE FROM attendance WHERE import_id = ?").run(id);
      this.db.prepare("UPDATE attendance_imports SET undone_at = ? WHERE id = ?").run(now, id);
    });
    return this.findImport(id);
  }

  async listImports(): Promise<ImportSummary[]> {
    const rows = this.db
      .prepare(`${IMPORT_SELECT} ORDER BY i.created_at DESC, i.id DESC`)
      .all() as unknown as ImportRow[];
    return rows.map(toImport);
  }

  async creditSavedCheckins(userId: number, email: string): Promise<number> {
    return this.transaction(() => {
      const rows = this.db
        .prepare(
          `SELECT a.id, i.tokens_each FROM attendance a JOIN attendance_imports i ON i.id = a.import_id
           WHERE a.email = ? AND a.credited_user_id IS NULL AND i.undone_at IS NULL`,
        )
        .all(clean(email)) as unknown as { id: number; tokens_each: number }[];
      const mark = this.db.prepare("UPDATE attendance SET credited_user_id = ? WHERE id = ?");
      let total = 0;
      for (const r of rows) {
        mark.run(userId, r.id);
        total += r.tokens_each;
      }
      if (total > 0) this.db.prepare("UPDATE users SET tokens = tokens + ? WHERE id = ?").run(total, userId);
      return total;
    });
  }

  async listAttendanceForUser(userId: number): Promise<AttendedEvent[]> {
    const rows = this.db
      .prepare(
        `SELECT i.event_name, i.event_date, i.tokens_each FROM attendance a
         JOIN attendance_imports i ON i.id = a.import_id
         WHERE a.credited_user_id = ? AND i.undone_at IS NULL
         ORDER BY i.event_date DESC, i.id DESC`,
      )
      .all(userId) as unknown as { event_name: string; event_date: string; tokens_each: number }[];
    return rows.map((r) => ({ eventName: r.event_name, eventDate: r.event_date, tokens: r.tokens_each }));
  }

  async purgeUncreditedBefore(cutoff: number): Promise<number> {
    const res = this.db
      .prepare(
        `DELETE FROM attendance WHERE credited_user_id IS NULL
         AND import_id IN (SELECT id FROM attendance_imports WHERE created_at < ?)`,
      )
      .run(cutoff);
    return Number(res.changes);
  }
}
