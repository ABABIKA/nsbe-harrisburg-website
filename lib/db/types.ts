import type { Role } from "../auth/roles";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  title: string | null;
  tokens: number;
  // Member's national NSBE ID; null until they add it on their profile.
  nsbeId: string | null;
}

export interface UserRecord extends User {
  passwordHash: string;
}

export class NsbeIdTakenError extends Error {
  constructor() {
    super("nsbe_id_taken");
  }
}

export class EmailTakenError extends Error {
  constructor() {
    super("email_taken");
    this.name = "EmailTakenError";
  }
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  title: string | null;
}

export interface UserPatch {
  role?: Role;
  title?: string | null;
  tokens?: number;
  passwordHash?: string;
}

export interface AnnouncementRecord {
  id: number;
  authorId: number;
  authorName: string;
  authorRole: Role;
  authorTitle: string | null;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: number; // ms since epoch
}

export interface ImportSummary {
  id: number;
  eventName: string;
  eventDate: string; // YYYY-MM-DD
  tokensEach: number;
  importedByName: string;
  createdAt: number;
  undoneAt: number | null;
  creditedCount: number;
  savedCount: number;
}

export interface AttendedEvent {
  eventName: string;
  eventDate: string;
  tokens: number;
}

export interface NewImport {
  eventName: string;
  eventKey: string;
  eventDate: string;
  tokensEach: number;
  importedBy: number;
  createdAt: number;
  rows: { email: string; name: string; userId: number | null }[];
}

export interface StoredSession {
  userId: number;
  expiresAt: number;
}

// Everything the site needs from a database. To move to a hosted database,
// implement this interface for it and point getStore() at the new class.
export interface Store {
  createUser(input: NewUser): Promise<UserRecord>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: number): Promise<UserRecord | null>;
  updateUser(id: number, patch: UserPatch): Promise<UserRecord | null>;
  // Throws NsbeIdTakenError if another member already has this ID.
  setNsbeId(userId: number, nsbeId: string | null): Promise<void>;
  countUsersWithRole(role: Role): Promise<number>;
  // Everyone, A to Z by name, without password hashes. `search` matches name or email.
  listUsers(search?: string): Promise<User[]>;
  createSession(input: {
    tokenHash: string;
    userId: number;
    expiresAt: number;
  }): Promise<void>;
  findSession(tokenHash: string): Promise<StoredSession | null>;
  deleteSession(tokenHash: string): Promise<void>;
  deleteSessionsForUser(userId: number): Promise<void>;
  createAnnouncement(input: {
    authorId: number;
    title: string;
    body: string;
    pinned: boolean;
    createdAt?: number;
  }): Promise<AnnouncementRecord>;
  // Pinned first, then newest first.
  listAnnouncements(): Promise<AnnouncementRecord[]>;
  findAnnouncement(id: number): Promise<AnnouncementRecord | null>;
  setAnnouncementPinned(id: number, pinned: boolean): Promise<AnnouncementRecord | null>;
  deleteAnnouncement(id: number): Promise<void>;
  // Torch check-in imports. A member can have extra emails (e.g. a personal
  // address an admin linked) so later imports match them automatically.
  findUserByAnyEmail(email: string): Promise<UserRecord | null>;
  addUserEmail(userId: number, email: string): Promise<void>;
  countedEmails(eventKey: string, eventDate: string, emails: string[]): Promise<Set<string>>;
  // Members already credited for this event, under any of their emails.
  creditedUserIds(eventKey: string, eventDate: string): Promise<Set<number>>;
  importsOnDate(eventDate: string): Promise<{ id: number; eventName: string; emails: string[] }[]>;
  // One transaction: saves the rows and adds tokensEach to every credited member.
  applyImport(input: NewImport): Promise<ImportSummary>;
  // One transaction: takes the tokens back (never below 0) and deletes the rows.
  undoImport(id: number, now: number): Promise<ImportSummary | null>;
  listImports(): Promise<ImportSummary[]>;
  creditSavedCheckins(userId: number, email: string): Promise<number>;
  listAttendanceForUser(userId: number): Promise<AttendedEvent[]>;
  purgeUncreditedBefore(cutoff: number): Promise<number>;
}
