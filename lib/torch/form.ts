import type { ImportError } from "./import";

export const MAX_FILE_BYTES = 500 * 1024;

// Copy for every outcome of the import page.
export const IMPORT_MESSAGES: Record<ImportError | "too_large" | "undone", string> = {
  forbidden: "Only the president and vice president can import check-ins.",
  event_name: "Enter the event name (up to 100 characters).",
  event_date:
    "Enter the event date. Imports are for events from today on, because current balances already include past events.",
  tokens: "Tokens per check-in must be a whole number from 1 to 10.",
  empty: "That file is empty.",
  no_email_column:
    "That file has no email column. Upload a CSV with an Email column. If it's an Excel file, save it as CSV first.",
  too_many_rows: "That file has more than 2,000 rows.",
  not_found: "That import no longer exists or was already undone.",
  too_large: "That file is larger than 500 KB.",
  undone: "Import undone. Tokens taken back.",
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function confirmedMessage(tokensEach: number, credited: number, saved: number): string {
  return `Added ${plural(tokensEach, "token", "tokens")} to ${plural(credited, "member", "members")}. ${plural(saved, "check-in", "check-ins")} saved for people without an account.`;
}

// Reads link:<email> fields whose value is a member id.
export function parseLinks(formData: FormData): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("link:") || typeof value !== "string" || !/^\d+$/.test(value)) continue;
    const id = Number(value);
    if (id > 0) out[key.slice(5).trim().toLowerCase()] = id;
  }
  return out;
}
