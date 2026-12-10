# NSBE + Penn State Two-Identity Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the public site, login, and member portal so they read as both NSBE and Penn State Harrisburg, matching the approved mockup.

**Architecture:** New color tokens live as CSS variables in `app/globals.css` and as a typed palette in `lib/design/palette.ts` (the palette module carries the contrast tests). Every component moves off the retired NSBE tokens (`--nsbe-black`, `--nsbe-cream`, `--nsbe-yellow`) onto the new ones; a guard test fails if any retired token is still used. The homepage hero is rebuilt as the photo-led layout.

**Tech Stack:** Next.js 16 (read `node_modules/next/dist/docs/` before writing Next code, especially `next/image` with `fill`), React 19, Tailwind v4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-06-psu-nsbe-identity-design.md`. Visual reference: `/Users/daron/Capstone/mockups/nsbe-psu-redesign-mockup.html` (outside the repo).

## Global Constraints

- Colors, exact: Nittany Navy `#001E44`, Beaver Blue `#1E407C`, Pugh Blue `#96BEE6`, Torch Gold `#E0B23A`, NSBE Red `#C8102E`, NSBE Green `#3F8F4A`, Paper `#F5F7FA`. Text ink `#0D1B2E`, muted text `#4A5A70`, lines `#D8DFEA`.
- Torch Gold is never text on white/paper. Pugh Blue is text only on navy.
- NSBE red, gold, green appear together only as the flame stripe (equal thirds, red, gold, green), under the public header, at the top of the portal, and at the top of login.
- No Penn State logos, shield, seal, Block S, or Nittany Lion.
- Name order: "NSBE at Penn State Harrisburg". Hero chapter line copy, exact: `Penn State Harrisburg Chapter`. Hero caption, exact: `2026–2027 E-Board`.
- Fonts unchanged: Barlow Condensed (headlines), Inter (body). No new typeface.
- All text/background pairs meet WCAG AA (4.5:1 normal text, 3:1 for text 24px+ or bold 18.66px+). Keyboard focus stays visible on navy and on white.
- Work on branch `daron-psu-restyle`, cut from `daron-eboard-officers`. Push and give Daron the PR link and text. Do not merge.

## Review Focus

1. Phone width (390px): hero photo above text, title not clipped, no sideways scroll. Covered by the Task 2 browser check.
2. Text on navy that used to be on black (muted grays like `text-white/60`, `#c9d6ea`): must still meet AA on `#001E44`. Covered by the palette contrast test (Task 1) plus the Task 4 check for `white/60` uses.
3. Keyboard focus ring on navy backgrounds: the existing `--nsbe-focus` `#2B74C8` is ~3.3:1 on navy, too weak. Task 1 changes the focus ring to Pugh Blue on dark surfaces; tested in Task 1.
4. Hero image fails to load or is slow: text side must still read on plain navy. Covered by Task 2 (photo panel has navy background behind the image).
5. Leftover retired colors in pages nobody looks at (admin members, announcements notices, e-board page). Covered by the Task 5 guard test.

---

### Task 1: Palette tokens and contrast tests

**Files:**
- Create: `lib/design/palette.ts`
- Create: `lib/design/palette.test.ts`
- Modify: `app/globals.css` (`:root` block, focus rule)

**Interfaces:**
- Produces: `PALETTE` (const object, keys `navy, blue, pugh, gold, red, green, paper, ink, muted, line, white`, hex strings), `contrastRatio(fg: string, bg: string): number` (WCAG 2.x relative luminance formula), `TEXT_PAIRS: { fg: keyof typeof PALETTE; bg: keyof typeof PALETTE; large?: boolean }[]`.
- Produces CSS variables: `--psu-navy, --psu-blue, --psu-pugh, --torch-gold, --nsbe-red (new value #c8102e), --nsbe-green (new value #3f8f4a), --paper, --ink, --ink-muted (#4a5a70), --line, --focus-light (#1e407c, used on white), --focus-dark (#96bee6, used on navy)`.

- [ ] **Step 1: Write the failing test** `lib/design/palette.test.ts`:
  - `contrastRatio("#ffffff", "#000000")` is `21` (to 1 decimal), and `contrastRatio("#777777", "#ffffff")` is about `4.48`.
  - every entry in `TEXT_PAIRS` is `>= 4.5`, or `>= 3` when `large`.
  - `TEXT_PAIRS` includes at least: white/navy, white/blue, pugh/navy, gold/navy, ink/paper, ink/white, muted/white, muted/paper, blue/white, white/red, navy/white.
  - focus: `contrastRatio(PALETTE.pugh, PALETTE.navy) >= 3` and `contrastRatio(PALETTE.blue, PALETTE.white) >= 3`.
  - guard: no `TEXT_PAIRS` entry has `fg: "gold"` with `bg` of `white` or `paper`.
- [ ] **Step 2: Run** `npx vitest run lib/design/palette.test.ts`. Expected: FAIL, cannot find module `./palette`.
- [ ] **Step 3: Implement** `lib/design/palette.ts` with the Global Constraints hex values; add the new variables to `:root` in `app/globals.css` (keep the old ones for now so nothing breaks). Change the global focus rule to `outline: 3px solid var(--focus-light)` and add a `.on-dark :focus-visible, .site-header :focus-visible` style using `var(--focus-dark)`.
- [ ] **Step 4: Run** `npx vitest run`. Expected: all pass (94 existing + new).
- [ ] **Step 5: Commit** `feat: Penn State + NSBE palette tokens with contrast tests`.

### Task 2: Public site: header, hero, homepage sections, public pages, footer

**Files:**
- Modify: `components/Hero.tsx`, `components/Navbar.tsx` (brand text), `components/PublicPage.tsx` (footer), `app/page.tsx` (footer text, section markup only where the mockup differs), `app/globals.css` (header, hero, `.about`, `.values`, `.involved`, `.next-up`, `.button-*`, `.footer`, public-page sections, `.officer-cta`, `.event-callout`)

**Interfaces:**
- Consumes: Task 1 CSS variables.
- Produces: CSS class `.flame` (three equal spans red/gold/green, 5px tall), reused by Tasks 3 and 4 as the same visual (Tailwind there, matching values).

- [ ] **Step 1: Hero.** Rebuild `Hero` as two columns (stacked on phones, photo first): left has a badge `NSBE at Penn State Harrisburg`, `h1` "National Society of Black Engineers" (two lines), a 72px x 4px gold rule, `p` `Penn State Harrisburg Chapter` (gold, Barlow Condensed 700), the line `Excellence, ownership, presence. A home for Black engineers and technologists on the Middletown campus.`, then Join NSBE (red, existing Discover East URL, new tab) and View events (`/events`, outline). Right: `figure` with `next/image` `fill`, `priority`, `src="/images/gallery/02-executive-board-steps.jpg"`, alt `The 2026 to 2027 executive board standing on stone steps at night in matching black NSBE quarter-zips`, a left-to-right navy fade, and `figcaption` `2026–2027 E-Board`. Remove the faded logo, rainbow title, side "NSBE" marker and yellow tag. Keep `id="top"` and `aria-labelledby="hero-title"`.
- [ ] **Step 2: Header and flame.** Header background navy; brand text "NSBE at" (Pugh) over "Penn State Harrisburg"; flame stripe directly under the header on every public page; current-page link color gold (on navy, allowed).
- [ ] **Step 3: Sections.** `.about` on white, headline navy (drop the red accent span color, keep markup), values row: gold 36px top rules, navy text. `.involved`: next-up half on paper with the event card and gold date rule, get-involved half on navy with gold bullet dots and the red Join button. Footer: darker navy `#00152f`, text `© 2026 NSBE at Penn State Harrisburg`. Public pages (`/about`, `/events`, `/resources`, `/eboard`): replace yellow sections and `.officer-cta` yellow with paper or navy following the same rule (light section = paper/white with navy text; call-to-action band = navy with white text).
- [ ] **Step 4: Check.** `npx tsc --noEmit && npm run lint && npm run build`, then start the site and screenshot `/`, `/about`, `/events`, `/eboard` at 1280px and 390px with the browser-automation skill. Expected: matches the mockup, no sideways scroll, no console errors, hero text readable with images blocked (check once with `page.route('**/*.jpg', r => r.abort())`).
- [ ] **Step 5: Commit** `feat: Penn State navy public site with photo hero`.

### Task 3: Login and sign-up

**Files:**
- Modify: `components/auth/AuthShell.tsx`, `components/auth/AuthForm.tsx`

- [ ] **Step 1:** Page background white/paper; left panel navy; four-color stripe becomes the flame stripe (red, gold, green, no black); logo `src` becomes `/images/nsbe-pennstatehbg-logo-256.png`; under the panel heading add the gold rule and `Penn State Harrisburg Chapter`. Remove the green ring decoration or recolor it to `white/8`. Primary submit button becomes navy (`--psu-navy`), inputs border `#9aa8bd` with ink text. Error red `#9a2b1f` stays (it passes on white).
- [ ] **Step 2: Check.** Existing auth tests pass (`npx vitest run`); screenshot `/login` and `/signup` at 1280px and 390px, including one with a validation error showing.
- [ ] **Step 3: Commit** `feat: navy login and sign-up`.

### Task 4: Member portal

**Files:**
- Modify: `components/portal/styles.ts`, `components/portal/PortalShell.tsx`, `components/portal/PortalNav.tsx`, `components/portal/SampleNote.tsx`, `app/portal/dashboard/page.tsx`, `app/portal/torch-tokens/page.tsx`, `app/portal/eboard/page.tsx`, `app/portal/announcements/page.tsx`, `app/portal/admin/members/page.tsx`, `app/portal/about/page.tsx`

**Interfaces:**
- Changes in `styles.ts`: remove `dotColor` and `borderColor`; add `dateRule` (`"border-t-4 border-[color:var(--torch-gold)]"`); `redLink` renamed `textLink` (Beaver Blue, underlined) with all call sites updated; `outlineButton`/`darkButton` use navy.

- [ ] **Step 1:** Sidebar and mobile menu navy, no dots (drop the `dot` field from nav items), current page white with an inset 4px gold left edge; group label `text-[#8ea6c6]` (check AA on navy, else use Pugh). Flame stripe at the top. Avatar circle Pugh with navy initials. Role pill: light blue tint `#e3eefa` with Beaver Blue text, no green.
- [ ] **Step 2:** Dashboard: membership role text navy (not green); Torch Tokens tile gets a gold progress bar toward `CONFERENCE_TOKEN_GOAL` with text `{n} more to qualify for conferences` (or `You qualify for conferences` at or above the goal); next-meeting card Beaver Blue with Pugh label; event date boxes use `dateRule` instead of rotating colored borders; zero-token notice and `SampleNote` use a blue left border.
- [ ] **Step 3:** Torch Tokens page bar gold; e-board page meeting card navy with Pugh label; announcements and admin notices: success border Beaver Blue, error stays red; pinned badge light blue tint with Beaver Blue text; portal about page logo uses the 256px PNG.
- [ ] **Step 4: Write test** `lib/portal/format.test.ts` gains `tokensToGoal(tokens: number, goal: number): string` cases: `(6, 10)` → `"4 more to qualify for conferences"`, `(9, 10)` → `"1 more to qualify for conferences"`, `(10, 10)` and `(12, 10)` → `"You qualify for conferences"`. Run, watch it fail, implement `tokensToGoal` in `lib/portal/format.ts`, run, pass. Use it in the dashboard tile.
- [ ] **Step 5: Check.** `npx vitest run && npx tsc --noEmit && npm run lint && npm run build`; sign in with the demo DB (`DATABASE_FILE=./data/slides.sqlite`) as jane, kofi, pat; screenshot dashboard, torch tokens, announcements, e-board, manage members at 1280px and 390px.
- [ ] **Step 6: Commit** `feat: navy member portal, gold Torch Tokens, no colored dots`.

### Task 5: Retire the old tokens

**Files:**
- Create: `lib/design/retired-colors.test.ts`
- Modify: `app/globals.css` (`:root`)

- [ ] **Step 1: Write the guard test:** walk `app/` and `components/` (`.ts`, `.tsx`, `.css`), fail listing file:line for any `var(--nsbe-yellow)`, `var(--nsbe-cream)`, `var(--nsbe-black)`, `#f4ec25`, `#d53636`, `#59b957`, or `#0a0a0a`.
- [ ] **Step 2: Run** it. Expected: PASS if Tasks 2 to 4 caught everything; any hit is fixed now, not skipped.
- [ ] **Step 3:** Delete `--nsbe-black`, `--nsbe-cream`, `--nsbe-yellow`, `--nsbe-focus`, `--border-light` from `:root`; update the comment at the top of `:root` to say the palette is NSBE + Penn State and points at `lib/design/palette.ts`.
- [ ] **Step 4: Run** `npx vitest run && npm run build`. Expected: all pass.
- [ ] **Step 5: Commit** `chore: retire old NSBE-only color tokens`.

### Task 6: Final review, push, pull request

- [ ] **Step 1:** Final whole-branch review per the execution skill.
- [ ] **Step 2:** Run the demo locally for Daron (`DATABASE_FILE=./data/slides.sqlite npx next start -p 3100`) and wait for his OK.
- [ ] **Step 3:** Push `daron-psu-restyle` only after Daron says to. Give him the GitHub compare link with base `daron-eboard-officers` if that branch is not merged yet, otherwise base `main`, plus a PR title and description (what changed, before/after screenshots list, "do not merge until the team approves"). Do not merge.
