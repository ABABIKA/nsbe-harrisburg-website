# Torch Token import from Discover East check-ins

Status: draft for Daron's approval. Builder check done.

## Why

Members earn Torch Tokens by scanning the event QR code in CORQ (Discover East). After each event, someone on the e-board works out the new counts by hand with Claude. The portal shows a token balance, but it is just a number an admin types in, so it is only as current as the last manual update.

The chapter may keep using this site after the capstone. This feature removes the hand step: an admin uploads the check-in file Discover East already produces, and every member's balance updates. The same attendance record can later feed an event calendar and an impact page built on real numbers (not part of this build).

## Goals

- An admin uploads one Discover East check-in file per event. Tokens are added to every matching member's account.
- Before anything changes, the admin sees a preview of who matched, who didn't, and who was already counted, and confirms it.
- Uploading the same file twice never double-counts anyone.
- Check-ins from people without a portal account are kept. They get their tokens automatically when they sign up with that email.
- A mistaken import can be undone, which takes its tokens back.
- Members can see which events earned their tokens on the Torch Tokens page.

## Non-goals

- No RSVPs or check-ins on our site. Discover East stays the place attendance is recorded.
- No live connection to Discover East. The site has no API access, so everything goes through the downloaded file.
- No calendar or impact page in this build.
- No hosting decision. This works on the local database like the rest of the portal.

## Anti-goals (a failure even if it technically works)

- Silently skipping someone who scanned in. Everyone who isn't matched must be listed on screen.
- Double-counting tokens.
- Keeping the uploaded file or any column other than name and email. Check-in files hold student data, so we keep only what the feature needs.
- A flow that takes longer than the current Claude step. Upload, check the preview, confirm: three steps.

## Constraints

- Next.js 16 App Router, React 19, TypeScript, Tailwind v4, Vitest, node:sqlite behind the existing `Store` interface (lib/db/types.ts). Every new database call is added to that interface, so a hosted database can implement it later.
- Permissions go through `can()` in lib/auth/roles.ts and are re-checked against the database role, like lib/auth/admin.ts does.
- WCAG 2.2 AA. The file input has a visible label. Preview results are in a real table with headers. The outcome message is announced (role="status"). Everything works from the keyboard. Same navy/gold palette and focus rules as the rest of the portal.
- Short, plain copy.

## Approaches considered

1. **Upload the Discover East check-in file (picked).** Discover East exports a CSV or Excel file of check-ins per event from the event's menu. The admin uploads it, and the site matches rows to members by email. This is the least work for officers, and it keeps a real attendance record. The risk is that we don't know the exact columns yet.
2. **Tick names in the portal.** No file needed, but it's slow for big events and easy to miss someone.
3. **Use Discover East's built-in Points feature.** Nothing to build, but it depends on the school enabling it, which we don't control.

Daron picked 1 on 2026-12-09.

## Design

### File handling

- Accept any spreadsheet with an email column, not just the Discover East export. If the chapter can't get the export, whoever tracks tokens now can upload their own sheet (name, email). Daron doesn't know yet where the check-in file will come from (2026-12-09).
- Accept `.csv` (required) and `.xlsx` (only if an existing dependency can read it; otherwise ask the admin to save as CSV). Builder's call; see below.
- Find the header row and the email column by a case-insensitive header match containing "email". Name comes from a "name" column, or "first name" + "last name". If there's no email column, refuse the file with a message saying so.
- Ignore rows with an empty or malformed email. Lowercase and trim emails. Collapse duplicate emails within one file to one check-in.
- File size cap: 1 MB. Row cap: 2,000.
- The file is parsed in memory and never written to disk.

### What the admin enters

- Event name (required, max 100 characters), event date (required), and tokens per check-in (whole number from 1 to 10, default 1).

### Data

New tables:

- `attendance_imports`: id, event_name, event_date, tokens_each, imported_by (user id), created_at, undone_at (null unless undone).
- `attendance`: id, import_id, email, name, credited_user_id (null until credited), with UNIQUE(event_name, event_date, email) across imports that aren't undone.

How tokens work: `users.tokens` stays the balance, and the existing manual edit still works for corrections.
- An import adds `tokens_each` to every matched member, records `credited_user_id`, and runs as one transaction.
- Signing up with an email that has uncredited check-ins credits them in the same step.
- Undo subtracts `tokens_each` from every credited member (never below 0), marks the import undone, and frees its rows so a corrected file can be imported again.

"Already counted" means the same email is already recorded for the same event name and date in an import that isn't undone.

### Screens

- **Portal → Admin → Import check-ins** (new page, admin only):
  1. The admin fills in the form and picks the file.
  2. The preview shows three counts (will get tokens, no account yet, already counted) and a table of everyone, with a status column.
  3. Confirm import, or Cancel.
- After confirming, the admin sees a status message ("Added 1 token to 23 members. 4 check-ins saved for people without an account.").
- **Past imports list** on the same page: event, date, counts, who imported it, and an Undo button with a confirm step.
- **Torch Tokens page (members):** a new "Events attended" list with event name, date and tokens earned, newest first.

### Permission

A new `import_attendance` permission, given to admin only for now. It's a one-line change in roles.ts if the chapter wants the Torch Chair (an officer) to have it.

### Calls made after the builder check (Claude's calls; Daron can overrule)

- **Unmatched rows can be linked by hand.** In the preview, the admin can pick a member for any "no account yet" row. The site remembers that extra email for the member, so the next import matches it automatically. This covers members who signed up with a personal email.
- **Imports are for events from now on.** Current balances already include past events counted by hand. The import page says so, and the event date can't be before the day this feature ships.
- **The duplicate key uses a cleaned-up name.** Event names are compared ignoring case, extra spaces and punctuation. The preview also warns when an earlier import on the same date shares more than half its emails, which catches "GBM" vs "General Body Meeting".
- **Sign-up requires an @psu.edu email (Claude's proposal; Daron to confirm).** This is a plain text check on the address, not Penn State single sign-on, which isn't available. It makes most check-ins match automatically. Existing accounts are unaffected.
- **Saved check-ins are credited automatically at sign-up (Daron's decision, 2026-12-09).** Accepted risk: emails aren't verified, so someone with the join code could sign up with a non-member's address and collect that person's saved tokens. The admin can undo the import, or fix the balance by hand.
- **Saved check-ins expire.** Check-ins never credited to anyone are deleted 365 days after their import. Undo deletes an import's saved check-ins right away.

## Left to the builder

- How to carry the parsed file from the preview to the confirm step without storing it: re-upload on confirm, or a signed hidden field, or similar. The file must not be written to disk.
- Whether `.xlsx` is supported (only with an already-installed library; no new dependency without asking).
- Exact page layout within the existing portal styles.

## Open item

- A real Discover East check-in file to confirm the column names. Until one arrives, build and test against a made-up file with the columns Anthology documents (name, email, check-in time). Any real file used in tests gets names and emails replaced first.
