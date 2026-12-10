import { describe, expect, it } from "vitest";
import { eventKey, readCheckins } from "./checkins";

describe("readCheckins", () => {
  it("reads name and email columns", () => {
    expect(readCheckins("Name,Email\nJane Doe,jane@psu.edu\n")).toEqual({
      ok: true,
      rows: [{ email: "jane@psu.edu", name: "Jane Doe" }],
      skipped: 0,
    });
  });

  it("joins first and last name columns", () => {
    const r = readCheckins("First Name,Last Name,Campus Email\nJane,Doe,jane@psu.edu");
    expect(r.ok && r.rows[0].name).toBe("Jane Doe");
  });

  it("finds the header even after title lines", () => {
    const r = readCheckins("Event Attendance Report\nGBM 12/9\nName,Email Address\nJane Doe,jane@psu.edu");
    expect(r.ok && r.rows).toEqual([{ email: "jane@psu.edu", name: "Jane Doe" }]);
  });

  it("handles BOM, CRLF, quoted commas and doubled quotes", () => {
    const r = readCheckins('﻿Name,Email\r\n"Doe, Jane ""JD""",jane@psu.edu\r\n\r\n');
    expect(r.ok && r.rows).toEqual([{ email: "jane@psu.edu", name: 'Doe, Jane "JD"' }]);
  });

  it("normalizes and de-duplicates emails", () => {
    const r = readCheckins("Name,Email\nJane, Jane@PSU.edu \nJane D,jane@psu.edu");
    expect(r.ok && r.rows.map((x) => x.email)).toEqual(["jane@psu.edu"]);
  });

  it("skips rows with empty or malformed emails", () => {
    const r = readCheckins("Name,Email\nA,not-an-email\nB,\nC,c@psu.edu");
    expect(r).toEqual({ ok: true, rows: [{ email: "c@psu.edu", name: "C" }], skipped: 2 });
  });

  it("rejects files without an email column", () => {
    expect(readCheckins("Name,Phone\nJane,555")).toEqual({ ok: false, error: "no_email_column" });
  });

  it("rejects empty text", () => {
    expect(readCheckins("")).toEqual({ ok: false, error: "empty" });
    expect(readCheckins("  \n \n")).toEqual({ ok: false, error: "empty" });
  });

  it("rejects more than 2000 data rows", () => {
    const lines = ["Name,Email"];
    for (let i = 0; i < 2001; i++) lines.push(`P${i},p${i}@psu.edu`);
    expect(readCheckins(lines.join("\n"))).toEqual({ ok: false, error: "too_many_rows" });
  });
});

describe("eventKey", () => {
  it("ignores case, spacing and punctuation", () => {
    expect(eventKey("  General  Body-Meeting! ")).toBe(eventKey("general body meeting"));
    expect(eventKey("GBM")).not.toBe(eventKey("General Body Meeting"));
  });
});
