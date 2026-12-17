# NSBE at Penn State Harrisburg: two-identity restyle

Date: 2026-12-06. Owner: Daron. Affects Hafsah's public site and shared colors, so she reviews before merge.

## Why

Survey feedback on the site:

- "You can only tell it's NSBE." Nothing looked like Penn State. They asked for "at Penn State Harrisburg" under the big title on the homepage.
- The NSBE colors are an eyesore at full strength: the lemon-yellow sections, the rainbow title, and the red/yellow/green dots beside every dashboard link ("too NSBE NSBE NSBE").

The site should read as both: an NSBE chapter, clearly at Penn State Harrisburg.

## Goals

- Penn State navy and blue become the main structural colors, everywhere (public pages, login, member portal).
- NSBE stays present but in small, deliberate doses.
- Homepage hero shows the chapter's own executive board photo, with "at Penn State Harrisburg" under the title.
- Every page still passes WCAG AA contrast and keeps visible keyboard focus.

## Non-goals

- No Penn State logos, shield, seal, Block S or Nittany Lion. Student organizations need university approval for those. Requesting the student-organization shield is a possible later step.
- No layout overhaul of the portal or public pages. Same structure, new colors, plus the new hero.
- No new features (RSVP, event sync).

## Anti-goals

- Losing the NSBE identity people liked (it must not turn into a generic Penn State template).
- Gold text on white or navy text on black (both unreadable).

## Approaches considered

- **A. Penn State navy base (chosen palette):** navy replaces black; NSBE colors shrink to accents. Clearest "both worlds" signal.
- **B. Keep black, add navy:** closest to today, but still reads mostly NSBE, which is the complaint.
- **C. Light, like Canvas/LionPATH:** calmest, but loses the NSBE identity.

Hero: Daron picked the **photo-led** hero over the type-led one. Full mockup for review: `/Users/daron/Capstone/mockups/nsbe-psu-redesign-mockup.html` (outside the repo).

## Design

Grounded in the chapter's own 2026-27 officer graphics: navy/black night photography, gold, and an elegant serif italic.

### Color tokens (replace current usage in `app/globals.css`, portal `styles.ts`, auth components)

| Token | Hex | Use |
|---|---|---|
| Nittany Navy | `#001E44` | header, hero, footer, dashboard sidebar, dark cards |
| Beaver Blue | `#1E407C` | links, active states, secondary buttons, "next meeting" card |
| Pugh Blue | `#96BEE6` | small text and labels on navy only |
| Torch Gold | `#E0B23A` | Torch Tokens (bars, highlights), thin rules, the "Penn State Harrisburg Chapter" line on navy. Never as text on white. |
| NSBE Red | `#C8102E` | Join NSBE button, flame stripe |
| NSBE Green | `#3F8F4A` | flame stripe only |
| Paper | `#F5F7FA` | light page background (replaces cream) |

- The three NSBE colors appear together once: a thin flame stripe (red, gold, green) under the header on public pages and the portal.
- Remove: lemon-yellow section backgrounds, rainbow hero title, colored sidebar dots, rotating red/green/yellow date boxes (date boxes get a gold top rule instead), yellow pills (become Pugh/blue tints).
- Focus ring stays a visible blue that contrasts on both navy and white.

### Type

- Keep Barlow Condensed (headlines) and Inter (body).
- No new fonts. The chapter line uses Barlow Condensed in gold.

### Homepage hero

- Left half: white title "National Society of Black Engineers", a short gold rule, then "Penn State Harrisburg Chapter" in gold Barlow Condensed (the chapter's own wording from its officer graphics; Daron preferred it over "at Penn State Harrisburg", which read awkwardly), the line "Excellence, ownership, presence. A home for Black engineers and technologists on the Middletown campus.", Join NSBE (red) and View events (outline) buttons.
- Right half: `public/images/gallery/02-executive-board-steps.jpg` fading into navy, caption **"2026–2027 E-Board"**, meaningful alt text. Swapping to another group photo is a one-line change.
- On phones the photo sits above or behind the text with a navy overlay so the text stays readable.

### Naming

- Header brand: "NSBE at" over "Penn State Harrisburg". Hero badge: "NSBE at Penn State Harrisburg" (Penn State's required order).

### Section that was yellow

- Becomes a white band: gold rule over the date, navy heading, blue "All events" link.

### Member portal and login

- Sidebar navy, no dots; current page = white highlight with gold left edge.
- Dashboard: Torch Tokens tile uses a gold progress bar toward the 10-token conference goal; next-meeting card in Beaver Blue; role badge in a light blue tint.
- Login/sign-up: black panel becomes navy with the same gold rule and "Penn State Harrisburg Chapter" line; four-color stripe becomes the flame stripe.

## Left to the builder

- Exact mapping of each existing class to the new tokens.
- Phone layout details of the photo hero.
- Contrast verification of every text/background pair after the change.

## Calls Daron didn't make (my calls, check while reading)

- Using photo 02 by default (Daron said the other group photo would also work).
- Keeping Hafsah's fonts with no new typeface.
- Applying the restyle to login and portal too, not just the homepage, since the complaint covered the dashboard.
