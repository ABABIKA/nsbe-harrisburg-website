import { describe, expect, it } from "vitest";
import { IMPORT_MESSAGES, confirmedMessage, parseLinks } from "./form";

describe("import form helpers", () => {
  it("parseLinks reads only positive integer links", () => {
    const f = new FormData();
    f.set("link:a@psu.edu", "3");
    f.set("link:b@psu.edu", "");
    f.set("link:c@psu.edu", "-1");
    f.set("link:d@psu.edu", "2.5");
    f.set("other", "4");
    expect(parseLinks(f)).toEqual({ "a@psu.edu": 3 });
  });

  it("every import error has a message", () => {
    const keys = ["forbidden", "event_name", "event_date", "tokens", "empty", "no_email_column", "too_many_rows", "not_found", "too_large", "undone"] as const;
    for (const k of keys) expect(IMPORT_MESSAGES[k].length).toBeGreaterThan(0);
  });

  it("confirmedMessage uses singular and plural correctly", () => {
    expect(confirmedMessage(1, 1, 0)).toBe("Added 1 token to 1 member. 0 check-ins saved for people without an account.");
    expect(confirmedMessage(2, 3, 1)).toBe("Added 2 tokens to 3 members. 1 check-in saved for people without an account.");
  });
});
