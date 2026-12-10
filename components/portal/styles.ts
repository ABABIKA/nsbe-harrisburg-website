// Shared class strings for the member portal. Colors come from the shared
// settings in app/globals.css. The "!" keeps these winning over the global
// resets for buttons and links.
export const card =
  "rounded-[6px] border border-[color:var(--line)] bg-white";

export const displayFont =
  "font-[family-name:var(--font-barlow-condensed)] font-extrabold uppercase";

const focus =
  "focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--focus-light)]";

export const outlineButton = `inline-flex items-center gap-2 rounded-[8px] border border-[color:var(--psu-navy)] bg-white px-4 py-2.5 text-sm! font-bold! text-[color:var(--psu-navy)]! hover:bg-[color:var(--paper)] ${focus}`;

export const signOutButton = outlineButton.replace(
  "text-[color:var(--psu-navy)]!",
  "text-[#7d2118]!",
);

export const darkButton = `inline-flex items-center gap-2 rounded-[8px] bg-[color:var(--psu-navy)] px-4 py-2.5 text-sm! font-bold! text-white! hover:opacity-85 ${focus}`;

export const textLink =
  "font-bold! text-[color:var(--psu-blue)]! underline! underline-offset-2 hover:text-[color:var(--psu-navy)]";

// Gold top rule on event date boxes (replaces the rotating NSBE colors).
export const dateRule = "border-t-4 border-[color:var(--torch-gold)]";

export const inputClass = `block w-full rounded-[6px] border border-[color:var(--ink-muted)] bg-white px-3 py-2 text-base text-[color:var(--ink)] ${focus}`;

export const focusRing = focus;
