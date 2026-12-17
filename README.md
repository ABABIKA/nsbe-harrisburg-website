# NSBE at Penn State Harrisburg

Capstone website for the National Society of Black Engineers (NSBE) chapter at Penn State Harrisburg. The completed implementation combines the approved public chapter website with a local-account member portal, attendance-based Torch Tokens, and role-gated officer and admin tools.

**GitHub repository:** [ABABIKA/nsbe-harrisburg-website](https://github.com/ABABIKA/nsbe-harrisburg-website)

## Features

### Public website

- Homepage with chapter photography, mission, chapter experience cards, next-up event, and calls to action.
- About page with the approved chapter introduction, interactive Three Pillars, purpose objectives, and Get Involved links.
- Events page with upcoming and past listings, categories, dates, times, locations, descriptions, and the Grow Together photo section.
- Officer Board with officer profiles and LinkedIn links, plus Discover East membership and Events links.
- Resources and opportunities pages, responsive navigation, and shared footer/copyright year.
- Central event data and local-date classification reused by the homepage, public Events page, member portal, dashboard, and member search.

### Member and officer portal

- Local sign-up/sign-in, persistent sessions, member dashboard, profile, announcements, events, opportunities, resources, Torch Token balance, and portal search.
- Members can view their own membership information, NSBE ID, and credited attendance history.
- Officers can post announcements, remove their own announcements, view the officer portal, and manage member NSBE IDs.
- Admins can do all officer actions, pin/delete any announcement, manage roles/titles and member Torch Token balances, and import/undo event attendance.
- Check-in rows without a registered account are retained and credited automatically when the person later signs up with the matching email.

## Technology and prerequisites

- Node.js 22.5 or newer and npm (the app uses built-in `node:sqlite`; Next.js 16 itself requires Node.js 20.9 or newer).
- SQLite is provided by Node's built-in `node:sqlite`; no separate database server is needed for local development.
- Next.js 16, React 19, TypeScript, Tailwind CSS 4, ESLint, and Vitest.

## Local setup

```bash
git clone https://github.com/ABABIKA/nsbe-harrisburg-website.git
cd nsbe-harrisburg-website
npm install
```

Copy `.env.example` to `.env.local` if you need local overrides. The defaults allow open local sign-up and store SQLite at `./data/nsbe.sqlite`. To require a chapter join code, set `JOIN_CODE` in the ignored local environment file; never commit secrets or a database file. `DATABASE_FILE` may be set to a different local path. The SQLite store creates the parent directory, schema, and migrations when the app first opens the database.

Start the development server:

```bash
npm run dev
```

Visit <http://localhost:3000>. The first public visit does not create a member; create a member through **Create account** using a Penn State email address. Sign-up accounts receive the member role. If an admin previously imported check-ins for the same email, those saved rows are credited during sign-up.

### Create the first admin

From the project root, run the setup script with the intended administrator details entered in your local terminal. It creates an admin account if that email is new:

```bash
npx tsx scripts/create-admin.ts "<name>" "<email>" "<password>" "<title>"
```

To promote an existing account, explicitly add `--promote`; this replaces its password and invalidates its existing sessions. Never put a real password, member information, `.env.local`, or the SQLite database in source control or shared documentation.

## Roles and permissions

Permissions are enforced from the role stored in SQLite, not from an officer title. The intended president and vice president receive the `admin` role during handoff.

| Role | Capabilities |
| --- | --- |
| Member | View the member portal, own profile/NSBE ID, event information, announcements, resources, opportunities, and own Torch Token/attendance history. |
| Officer | Member capabilities; view officer tools, post announcements, delete announcements they authored, and add/update/remove member NSBE IDs. |
| Admin | Officer capabilities; pin announcements, delete any announcement, manage member roles/titles and Torch Token balances, and import or undo attendance imports. |

The signup form does not allow a user to choose a privileged role. Admin setup or a current admin is required to assign elevated roles.

### Set up demo accounts

Before running the demo setup script, ensure your ignored `.env.local` includes `DATABASE_FILE=./data/nsbe.sqlite`. Add four private passwords to the same file, using a different password for each account; each must be 8–128 characters:

```dotenv
NSBE_DEMO_MEMBER_PASSWORD=replace-with-a-local-password
NSBE_DEMO_OFFICER_PASSWORD=replace-with-a-local-password
NSBE_DEMO_PRESIDENT_PASSWORD=replace-with-a-local-password
NSBE_DEMO_VP_PASSWORD=replace-with-a-local-password
```

Then run this from the project root:

```bash
npx tsx scripts/setup-demo-accounts.ts
```

The script creates only missing accounts and leaves existing accounts—including their passwords, roles, titles, and other data—unchanged. To intentionally change an existing account, use the normal admin account-management flow; rerunning setup is not a reset operation. The demo identities are `demo.member@nsbeharrisburg.test` (member), `demo.officer@nsbeharrisburg.test` (officer, Secretary), `demo.president@nsbeharrisburg.test` (admin, President), and `demo.vp@nsbeharrisburg.test` (admin, Vice President). Passwords and the SQLite database remain local and must not be committed.

## Torch Token attendance imports

Admins use **Portal → Import Check-ins** (`/portal/admin/import`). Upload the event check-in CSV, provide the event name/date and tokens per attendee, review the preview, and confirm the import. The CSV must contain an `Email` column. The import flow validates rows, identifies existing members, avoids duplicate credit for the same event, and reports existing accounts, unmatched emails, and already-counted attendees. Imports can be undone from the import history.

- Matching attendee emails are credited when an admin confirms the import.
- Emails without an account are stored temporarily. A later signup with that same email automatically credits the saved check-ins; an admin can also link an unmatched row to a member during import.
- Only admins can import or undo check-ins. Admins can also adjust balances from member management when a correction is needed.
- The conference qualification goal displayed by the portal is 10 Torch Tokens.
- **Before actual chapter launch, confirm `IMPORT_START_DATE` in [`lib/torch/rules.ts`](./lib/torch/rules.ts) with the chapter.** Do not change this date without that confirmation; it limits which attendance dates can be imported.

## NSBE ID management

Officers and admins manage IDs at `/portal/officer/nsbe-ids`. Add each ID after the member registers with NSBE national. IDs must be 4–20 letters/numbers, unique in this local database, and contain no spaces. Members see the value on their profile. The site does not validate IDs against or synchronize them with NSBE national systems.

## Development and verification

```bash
npm run dev       # local development server
npm run build     # production build
npm run start     # serve the production build locally
npm run lint      # ESLint
npx tsc --noEmit  # TypeScript check
npm test          # Vitest automated tests
```

The test suite uses temporary databases for SQLite-backed tests. Do not use a private or production database as a test database.

## Project structure

```text
app/                    Public pages, auth actions, and role-gated portal routes
  about/ events/ eboard/ resources/   Public chapter pages
  portal/               Dashboard, member pages, officer and admin tools
components/             Shared public, auth, and portal UI components
docs/                   Handoff notes, photo guidance, and implementation specs
lib/
  auth/                 Accounts, sessions, authorization and announcements
  db/                   SQLite store, schema and migrations
  portal/               Central content, date classification, search, NSBE IDs
  torch/                Check-in CSV parsing, import rules and token crediting
public/images/          Chapter, event, and officer photographs
scripts/                Local first-admin setup utility
```

Runtime local state belongs in ignored `.env.local` and `data/`; neither should be committed. Use `.env.example` as the safe configuration template.

## Sample content and handoff limitations

- Event listings marked **Sample** (including the fictional upcoming demonstrations) are examples only, not confirmed chapter events. The event copy and classification are centralized in `lib/portal/content.ts`; replace or verify them with chapter-approved details before launch. Public links direct visitors to Discover East for official event details and registration; no event-specific registration URLs are invented here.
- Opportunities, resources, social links, and the officer-board meeting details include sample or unfinished content. Check each item, caption, photograph, officer name/title, and external destination with the chapter before deployment.
- The NSBE IDs in this portal are entered and stored locally, not synchronized with NSBE national.
- SQLite is configured for this local capstone implementation. A production/shared deployment needs an explicitly selected persistent database and deployment configuration; this project does not configure external hosting.
- Local accounts use password-based authentication and SQLite sessions. There is no email verification or SSO in this implementation.
- Real chapter content, role assignments, `IMPORT_START_DATE`, secrets, persistent storage, and deployment configuration require confirmation during handoff. Do not infer or independently change launch data.

---

Interdisciplinary capstone project at Penn State Harrisburg, developed in collaboration with the NSBE Harrisburg chapter.
