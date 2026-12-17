# Torch Token Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An admin uploads a check-in spreadsheet (CSV) for one event, previews who gets Torch Tokens, confirms, and can undo. Members see the events that earned their tokens.

**Architecture:**
- A pure CSV reader (`lib/torch/checkins.ts`) turns file text into check-in rows.
- Tested domain functions (`lib/torch/import.ts`) check permissions and inputs, then call new `Store` methods. Each import's writes run as one SQLite transaction.
- Admin server actions and a small client form sit on top, in the same pattern as `app/portal/admin/members`.

**Tech Stack:** Next.js 16 App Router, React 19 (`useActionState`), TypeScript, Tailwind v4, Vitest, node:sqlite.

**Spec:** `docs/superpowers/specs/2026-12-09-torch-token-import-design.md`

## Global Constraints

- Read `node_modules/next/dist/docs/` before writing Next code (AGENTS.md). Server Actions are capped at 1 MB per request by default.
- No new dependencies. CSV only: no xlsx library is installed. If someone uploads an Excel file, the message tells them to save it as CSV.
- Every new database call goes on the `Store` interface (`lib/db/types.ts`) and is implemented in `SqliteStore`.
- Permissions are checked with `can()` against the role currently stored in the database, as `allowed()` does in `lib/auth/admin.ts`. Every server action re-checks with `requireRole("import_attendance")`.
- The uploaded file is never written to disk. Only email, name and event details are stored.
- Event name: required, 1 to 100 characters after trimming. Event date: a real `YYYY-MM-DD` date, no earlier than `IMPORT_START_DATE`. Tokens per check-in: a whole number from 1 to 10, default 1. Rows: at most 2,000. File: at most 500 KB.
- Saved check-ins that were never credited are deleted 365 days after their import.
- Sign-up requires an email ending in `@psu.edu`. This applies to new sign-ups only; existing accounts are untouched.
- WCAG 2.2 AA:
  - every input has a visible label
  - preview results go in a `<table>` with `<th scope="col">` headers
  - outcome messages use `role="status"`
  - full keyboard use, existing portal focus styles
  - status is never shown by color alone
- Plain, short copy. Use the navy/gold portal styles from `components/portal/styles.ts`.

## Review Focus

1. **Real-world CSV quirks.** A UTF-8 byte-order mark, Windows `\r\n` line endings, quoted fields containing commas or `""`, and blank trailing lines must all parse. Test in Task 1.
2. **The same person written differently.** `" Jane@PSU.edu "` in the file must match the account `jane@psu.edu`. If the same email appears twice in one file, it is credited once. Test in Tasks 1 and 3.
3. **Linking to an email someone else owns.** Linking a row's email to member A when that email is member B's main or extra email must be refused for that row, not silently moved. Test in Task 3.
4. **Undo after a balance was lowered by hand.** If an admin lowered the member's balance after the import, undo must leave tokens at 0 or above, never negative. Test in Task 2.
5. **A tampered confirm form.** The confirm step re-reads rows from a hidden field. Rows with bad emails, more than 2,000 rows, or link targets that don't exist are rejected or skipped on the server. Test in Task 3.

---

### Task 1: Read check-ins from CSV text

**Files:**
- Create: `lib/torch/checkins.ts`
- Test: `lib/torch/checkins.test.ts`

**Interfaces:**
- Produces:
  - `export interface Checkin { email: string; name: string }`. The email is trimmed and lowercased; the name is trimmed and may be `""`.
  - `export type ReadResult = { ok: true; rows: Checkin[]; skipped: number } | { ok: false; error: "empty" | "no_email_column" | "too_many_rows" }`
  - `export function readCheckins(text: string): ReadResult`
  - `export function eventKey(name: string): string`: lowercase, every run of non-letters and non-digits becomes one space, trimmed.
  - `export const MAX_ROWS = 2000`
  - `export function isEmail(value: string): boolean`. Reuse the rules of `validEmail` in `lib/auth/accounts.ts` by exporting that function and calling it.

- [ ] **Step 1: Write the failing tests** in `lib/torch/checkins.test.ts`:
  - `reads name and email columns`: `"Name,Email\nJane Doe,jane@psu.edu\n"` → `rows` equals `[{ email: "jane@psu.edu", name: "Jane Doe" }]`, `skipped` 0.
  - `joins first and last name columns`: header `First Name,Last Name,Campus Email` → name `"Jane Doe"`.
  - `finds the header even after title lines`: two junk lines without "email", then the header → rows read. The header row is the first row with any cell containing "email" (case-insensitive).
  - `handles BOM, CRLF, quoted commas and doubled quotes`: `"﻿Name,Email\r\n\"Doe, Jane \"\"JD\"\"\",jane@psu.edu\r\n\r\n"` → name `Doe, Jane "JD"`.
  - `normalizes and de-duplicates emails`: rows `" Jane@PSU.edu "` and `"jane@psu.edu"` → one row with `jane@psu.edu`.
  - `skips rows with empty or malformed emails`: `"not-an-email"` and `""` → not in `rows`, `skipped` 2.
  - `rejects files without an email column` → `{ ok: false, error: "no_email_column" }`.
  - `rejects empty text` (`""` or only whitespace) → `error: "empty"`.
  - `rejects more than 2000 data rows` (2,001 valid rows) → `error: "too_many_rows"`.
  - `eventKey ignores case, spacing and punctuation`: `eventKey("  General  Body-Meeting! ")` equals `eventKey("general body meeting")`.

- [ ] **Step 2: Run to verify they fail**
  Run: `npx vitest run lib/torch/checkins.test.ts`
  Expected: FAIL, cannot find module `./checkins`.

- [ ] **Step 3: Implement `lib/torch/checkins.ts`.** Write a small RFC 4180 parser (quotes, doubled quotes, CR/LF). Strip a leading `﻿`. Pick the email column as the first header cell containing `email`. The name is a header cell equal to `name` or containing `full name`; otherwise join cells containing `first` and `last`; otherwise `""`. Export `validEmail` from `lib/auth/accounts.ts` as `isEmail` (re-export or rename the export, keeping the internal call working).

- [ ] **Step 4: Run to verify they pass**
  Run: `npx vitest run lib/torch/checkins.test.ts lib/auth/accounts.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit**
  `git add lib/torch lib/auth/accounts.ts && git commit -m "feat: read Torch check-ins from a CSV file"`

---

### Task 2: Store attendance, extra emails and imports

**Files:**
- Modify: `lib/db/types.ts` (new types and `Store` methods)
- Modify: `lib/db/sqlite.ts` (tables and methods)
- Test: `lib/db/attendance.test.ts`

**Interfaces:**
- Consumes: nothing from Task 1 except the `Checkin` shape. Do not import it into `lib/db`; declare `{ email: string; name: string; userId: number | null }` inline.
- Produces, in `lib/db/types.ts`:
  ```ts
  export interface ImportSummary {
    id: number; eventName: string; eventDate: string; tokensEach: number;
    importedByName: string; createdAt: number; undoneAt: number | null;
    creditedCount: number; savedCount: number;
  }
  export interface AttendedEvent { eventName: string; eventDate: string; tokens: number }
  export interface NewImport {
    eventName: string; eventKey: string; eventDate: string; tokensEach: number;
    importedBy: number; createdAt: number;
    rows: { email: string; name: string; userId: number | null }[];
  }
  ```
  New `Store` methods:
  - `findUserByAnyEmail(email: string): Promise<UserRecord | null>` checks `users.email`, then `user_emails`.
  - `addUserEmail(userId: number, email: string): Promise<void>` throws `EmailTakenError` if the email is any user's main or extra email.
  - `countedEmails(eventKey: string, eventDate: string, emails: string[]): Promise<Set<string>>`
  - `importsOnDate(eventDate: string): Promise<{ id: number; eventName: string; emails: string[] }[]>` (not undone)
  - `applyImport(input: NewImport): Promise<ImportSummary>` runs in one transaction:
    - inserts the import and its rows
    - sets `credited_user_id` for rows that have a `userId`
    - adds `tokensEach` to each credited user
    - stores `credited_count` and `saved_count`
  - `undoImport(id: number, now: number): Promise<ImportSummary | null>` runs in one transaction:
    - sets `tokens = MAX(0, tokens - tokens_each)` for each credited user
    - deletes the import's attendance rows
    - sets `undone_at`
    - returns `null` if the import is missing or already undone
  - `listImports(): Promise<ImportSummary[]>`, newest first.
  - `creditSavedCheckins(userId: number, email: string): Promise<number>` credits uncredited rows for that email in imports that aren't undone, adds their tokens to the user, and returns the tokens added.
  - `listAttendanceForUser(userId: number): Promise<AttendedEvent[]>` returns credited rows from imports that aren't undone, newest event date first.
  - `purgeUncreditedBefore(cutoff: number): Promise<number>` deletes uncredited rows whose import `created_at < cutoff`.
- Tables, created in the constructor with `CREATE TABLE IF NOT EXISTS`:
  - `user_emails(email TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id))`
  - `attendance_imports(id, event_name, event_key, event_date TEXT, tokens_each INTEGER, imported_by INTEGER REFERENCES users(id), created_at INTEGER, undone_at INTEGER NULL, credited_count INTEGER, saved_count INTEGER)`
  - `attendance(id, import_id INTEGER REFERENCES attendance_imports(id), event_key TEXT, event_date TEXT, email TEXT, name TEXT, credited_user_id INTEGER NULL, UNIQUE(event_key, event_date, email))`

- [ ] **Step 1: Write the failing tests** in `lib/db/attendance.test.ts` (in-memory `SqliteStore`, same helpers as `lib/auth/admin.test.ts`):
  - `applyImport credits matched users and saves the rest`: user A (3 tokens) + one unknown email, `tokensEach` 2 → A has 5, summary `creditedCount` 1, `savedCount` 1.
  - `countedEmails finds emails already imported for the same event`: after an import, it returns a set containing A's email for the same `eventKey`/date, and an empty set for another date.
  - `applyImport rejects a duplicate email for the same event`: a second `applyImport` with the same key, date and email throws, and A's tokens are unchanged (the transaction rolled back).
  - `undoImport takes tokens back but never below zero` (Review Focus 4): import credits A +2 → `updateUser(A, { tokens: 1 })` → undo → A has 0, `undoneAt` set, and `countedEmails` is empty again.
  - `undoImport returns null the second time`.
  - `findUserByAnyEmail and addUserEmail`: add an extra email to A; finding by it returns A. Adding B's main email to A throws `EmailTakenError`.
  - `creditSavedCheckins credits saved rows once`: an import saves `new@psu.edu` (tokensEach 3) → create user → `creditSavedCheckins` returns 3, user has 3. Calling again returns 0.
  - `listAttendanceForUser skips undone imports`.
  - `purgeUncreditedBefore deletes only old uncredited rows`.

- [ ] **Step 2: Run to verify they fail**
  Run: `npx vitest run lib/db/attendance.test.ts`
  Expected: FAIL, the store has no method `applyImport`.

- [ ] **Step 3: Implement in `lib/db/types.ts` and `lib/db/sqlite.ts`.** Use `this.db.exec("BEGIN")` … `COMMIT`, with `ROLLBACK` in `catch`, for both transactions.

- [ ] **Step 4: Run to verify they pass**
  Run: `npx vitest run lib/db`
  Expected: PASS (the existing sqlite tests too).

- [ ] **Step 5: Commit**
  `git add lib/db && git commit -m "feat: store attendance imports, extra emails and saved check-ins"`

---

### Task 3: Preview, confirm and undo rules

**Files:**
- Modify: `lib/auth/roles.ts` (add the `"import_attendance"` permission, admin only)
- Create: `lib/torch/import.ts`
- Test: `lib/torch/import.test.ts`, plus one case in `lib/auth/roles.test.ts`

**Interfaces:**
- Consumes: `readCheckins`, `eventKey`, `isEmail`, `MAX_ROWS`, `Checkin` (Task 1); the Store methods (Task 2).
- Produces:
  ```ts
  export const IMPORT_START_DATE = "2026-12-09"; // update to the ship date when merged
  export const SAVED_CHECKIN_DAYS = 365;
  export type RowStatus = "credit" | "no_account" | "already_counted";
  export interface PreviewRow { email: string; name: string; status: RowStatus; memberName: string | null }
  export interface EventInput { eventName: unknown; eventDate: unknown; tokensEach: unknown }
  export type ImportError = "forbidden" | "event_name" | "event_date" | "tokens" | "empty" | "no_email_column" | "too_many_rows" | "not_found";
  export type PreviewResult =
    | { ok: true; event: { eventName: string; eventDate: string; tokensEach: number }; rows: PreviewRow[]; skipped: number;
        counts: Record<RowStatus, number>; similar: { eventName: string; overlap: number } | null }
    | { ok: false; error: ImportError };
  export function previewImport(store: Store, actor: User, event: EventInput, csvText: string): Promise<PreviewResult>;
  export function confirmImport(store: Store, actor: User, event: EventInput, rows: unknown,
    links: Record<string, number>, now: number): Promise<{ ok: true; summary: ImportSummary; linkErrors: string[] } | { ok: false; error: ImportError }>;
  export function undoAttendanceImport(store: Store, actor: User, importId: number, now: number):
    Promise<{ ok: true; summary: ImportSummary } | { ok: false; error: "forbidden" | "not_found" }>;
  ```
- Rules:
  - `similar` is set when an import on the same date with a different `eventKey` shares more than 50% of this file's emails. `overlap` is a whole percentage.
  - `confirmImport` re-validates everything:
    - `rows` must be an array of at most `MAX_ROWS` objects; drop entries with a non-string or non-email `email`
    - names are cut to 100 characters
    - re-match rows on the server
    - apply `links` (email → user id) only to rows with no account, and only if the user exists and `addUserEmail` succeeds. Otherwise add the email to `linkErrors` and save the row uncredited.
    - skip rows already counted
    - call `purgeUncreditedBefore(now - SAVED_CHECKIN_DAYS*86400000)`, then `applyImport`

- [ ] **Step 1: Write the failing tests** in `lib/torch/import.test.ts`:
  - `refuses members and officers`: both get `{ ok: false, error: "forbidden" }` from all three functions. An admin passes.
  - `validates event inputs`: name `""` and a 101-character name → `event_name`; `"2026-02-30"`, `"12/09/2026"`, and a date before `IMPORT_START_DATE` → `event_date`; tokens `0`, `11`, `1.5`, `"abc"` → `tokens`; tokens `""` defaults to 1.
  - `preview marks credit, no_account and already_counted` (Review Focus 2): the file has `" A@PSU.edu "`, `new@psu.edu`, and B's email, which an earlier import already counted for `"GBM "` on the same date, with this upload named `"gbm"` → statuses `credit`, `no_account`, `already_counted`; counts `{credit:1,no_account:1,already_counted:1}`.
  - `preview matches extra emails`: A has the extra email `a.personal@gmail.com`, which is in the file → `credit`, `memberName` A's name.
  - `preview warns about a likely duplicate under another name`: an earlier import "General Body Meeting" with the same 4 emails on the same date, this one named "GBM" → `similar` equals `{ eventName: "General Body Meeting", overlap: 100 }`.
  - `confirm credits tokens and saves the rest`: A goes +tokensEach, `summary.savedCount` 1.
  - `confirm applies a manual link and remembers it`: link `new@psu.edu` → A → A credited; `findUserByAnyEmail("new@psu.edu")` returns A.
  - `confirm refuses a link to an email another member owns` (Review Focus 3): link B's extra email to A → `linkErrors` contains it, A's tokens unchanged for that row, the email still maps to B.
  - `confirm ignores tampered rows` (Review Focus 5): rows `[{email:"x"}, {email: 5}, "junk"]` plus one valid row → only the valid row is imported. 2,001 rows → `too_many_rows`. A link to user id 9999 → listed in `linkErrors`.
  - `confirm twice does not double count`: the second confirm credits 0 and marks everyone already counted (`creditedCount` 0).
  - `undo returns tokens and reports not_found for a bad id`.
  - In `lib/auth/roles.test.ts`: `only admins can import attendance`.

- [ ] **Step 2: Run to verify they fail**
  Run: `npx vitest run lib/torch/import.test.ts lib/auth/roles.test.ts`
  Expected: FAIL, cannot find module `./import`.

- [ ] **Step 3: Implement `lib/torch/import.ts`** and add `"import_attendance"` to the `Permission` union and the admin list in `roles.ts`. Date check: matches `/^\d{4}-\d{2}-\d{2}$/` and round-trips through `new Date(value + "T00:00:00Z").toISOString().slice(0,10)`.

- [ ] **Step 4: Run to verify they pass**
  Run: `npx vitest run`
  Expected: PASS, whole suite.

- [ ] **Step 5: Commit**
  `git add lib && git commit -m "feat: preview, confirm and undo Torch check-in imports"`

---

### Task 4: Penn State email at sign-up, and saved check-ins credited at sign-up

**Files:**
- Modify: `lib/auth/accounts.ts` (`signUp`)
- Modify: `app/actions/auth.ts` (pass the domain)
- Test: `lib/auth/accounts.test.ts`

**Interfaces:**
- Consumes: `store.creditSavedCheckins` (Task 2).
- Produces: `signUp(store, input, opts: { requiredJoinCode?: string; requiredEmailDomain?: string })`. When `requiredEmailDomain` is set and the email doesn't end with `"@" + requiredEmailDomain`, return `errors.email = ["Use your Penn State email (ending in @psu.edu)."]`. After `createUser` succeeds, always call `creditSavedCheckins(record.id, email)`, and return the user with the updated token count.

- [ ] **Step 1: Write the failing tests** in `lib/auth/accounts.test.ts`:
  - `requires the given email domain`: `{...good, email: "jane@gmail.com"}` with `{ requiredEmailDomain: "psu.edu" }` → `errors.email[0]` equals `"Use your Penn State email (ending in @psu.edu)."`. `"jane@psu.edu"` is accepted, and so is `"JANE@PSU.EDU"` (normalized first). `"jane@notpsu.edu"` is refused.
  - `credits saved check-ins when the account is created`: `applyImport` with an uncredited row for `jane@psu.edu` (tokensEach 2) → sign up as `jane@psu.edu` → `r.user.tokens` is 2.

- [ ] **Step 2: Run to verify they fail**
  Run: `npx vitest run lib/auth/accounts.test.ts`
  Expected: FAIL on both new tests.

- [ ] **Step 3: Implement.** In `app/actions/auth.ts`, pass `requiredEmailDomain: "psu.edu"`. Change the sign-up email field's hint text to "Your Penn State email" in `app/signup/page.tsx` (or wherever the field label lives).

- [ ] **Step 4: Run to verify they pass**
  Run: `npx vitest run`
  Expected: PASS, whole suite. Existing fixtures using `@x.com` still pass because the option isn't set there.

- [ ] **Step 5: Commit**
  `git add lib/auth app && git commit -m "feat: Penn State email at sign-up, credit saved check-ins"`

---

### Task 5: Admin import page

**Files:**
- Create: `app/portal/admin/import/page.tsx` (server, `requireRole("import_attendance")`, past imports list)
- Create: `app/portal/admin/import/actions.ts` (`"use server"`: `previewAction`, `confirmAction`, `undoAction`)
- Create: `components/portal/ImportForm.tsx` (client; `useActionState` for preview, then a confirm form)
- Modify: `app/portal/admin/members/page.tsx` (add an "Import check-ins" link)
- Modify: `components/portal/PortalNav.tsx` (an admin-only link, if the nav already shows admin links; follow the existing pattern)
- Test: `lib/torch/import-actions.test.ts` covers the pure helpers below.

**Interfaces:**
- Consumes: `previewImport`, `confirmImport`, `undoAttendanceImport`, `PreviewResult`, `IMPORT_START_DATE` (Task 3); `store.listImports()` (Task 2).
- Produces, in `lib/torch/form.ts`:
  - `export function parseLinks(formData: FormData): Record<string, number>`: reads `link:<email>` fields whose value is a positive integer.
  - `export const IMPORT_MESSAGES: Record<ImportError | "confirmed" | "undone", string>`, which holds the exact copy below.
- Copy:
  - forbidden: "Only the president and vice president can import check-ins."
  - event_name: "Enter the event name (up to 100 characters)."
  - event_date: "Enter the event date. Imports are for events from today on, because current balances already include past events."
  - tokens: "Tokens per check-in must be a whole number from 1 to 10."
  - empty: "That file is empty."
  - no_email_column: "That file has no email column. Upload a CSV with an Email column. If it's an Excel file, save it as CSV first."
  - too_many_rows: "That file has more than 2,000 rows."
  - not_found: "That import no longer exists or was already undone."
  - confirmed: "Added {n} token(s) to {credited} member(s). {saved} check-in(s) saved for people without an account."
  - undone: "Import undone. Tokens taken back."
- Flow:
  - **Preview:** the form posts the file, event name, date and tokens. The action checks `file.size <= 500 * 1024` (otherwise "That file is larger than 500 KB."), reads it with `await file.text()`, and returns the `PreviewResult`.
  - **Preview screen:** the counts, the `similar` warning if any, and a table with columns Name, Email, Status, Link to member. The link column appears only for `no_account` rows: a `<select name="link:<email>">` of members from `listUsers()`, with a "No link" default.
  - **Confirm:** the confirm form carries the event fields and `rows` as hidden JSON (`email` and `name` only), so the file is never stored. "Cancel" resets to the empty form.
  - **Past imports:** a table of event, date, tokens each, credited, saved, imported by, and status. Each row has an Undo button: a form that posts `id` and requires a checkbox "Yes, take these tokens back" before submitting.

- [ ] **Step 1: Write the failing tests** in `lib/torch/import-actions.test.ts`:
  - `parseLinks reads only positive integer links`: `link:a@psu.edu=3`, `link:b@psu.edu=`, `link:c@psu.edu=-1`, `other=4` → `{ "a@psu.edu": 3 }`.
  - `every import error has a message`: each `ImportError` key is in `IMPORT_MESSAGES` and is a non-empty string.

- [ ] **Step 2: Run to verify they fail**
  Run: `npx vitest run lib/torch/import-actions.test.ts`
  Expected: FAIL, cannot find module `./form`.

- [ ] **Step 3: Implement `lib/torch/form.ts`, the page, actions and form.** Status cells use text ("Gets tokens", "No account yet", "Already counted"), not color alone. The result message is a `role="status"` element. Every input has a `<label>`.

- [ ] **Step 4: Verify**
  Run: `npx vitest run && npx tsc --noEmit && npm run lint && npm run build`
  Expected: all pass. Then restart the demo server (`pkill -f "next start -p 3100"; DATABASE_FILE=./data/slides.sqlite npx next start -p 3100`). Using the browser-automation script and signed in as `pat@example.com`:
  - upload a 3-row CSV with one demo member email
  - preview shows 1 "Gets tokens"
  - confirm shows the status message
  - the past imports list shows the import
  - Undo takes it back
  - Tab through the page; every control gets a visible focus ring
  - take a screenshot and look at it

- [ ] **Step 5: Commit**
  `git add app components lib && git commit -m "feat: admin page to import Torch check-ins"`

---

### Task 6: Events attended on the Torch Tokens page

**Files:**
- Modify: `app/portal/torch-tokens/page.tsx`

**Interfaces:**
- Consumes: `store.listAttendanceForUser(userId)` (Task 2).

- [ ] **Step 1: Covered by an existing test.** `listAttendanceForUser` is tested in Task 2, so this task is display only.

- [ ] **Step 2: Implement.** Add a card "Events attended" with a list (`<ul>`): event name, date formatted like other portal dates (`lib/portal/format.ts`), and "+{tokens} token(s)". When it's empty: "No events counted yet. Scan in at chapter events through CORQ to earn tokens."

- [ ] **Step 3: Verify**
  Run: `npx vitest run && npx tsc --noEmit && npm run build`, then the browser script: after an import that credits `jane@example.com`, sign in as Jane, see the event in the list, and take a screenshot.

- [ ] **Step 4: Commit**
  `git add app && git commit -m "feat: members see events that earned their Torch Tokens"`
