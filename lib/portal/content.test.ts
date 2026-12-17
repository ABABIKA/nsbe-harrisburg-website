import { describe, expect, it } from "vitest";
import { classifyEvents, type EventItem } from "./content";

const event = (id: string, date: string): EventItem => ({
  id,
  title: id,
  category: "Chapter event",
  date,
  time: "12:00 PM",
  location: "Campus",
  summary: "Test event.",
  isSample: true,
});

describe("classifyEvents", () => {
  it("treats today as upcoming and sorts both groups chronologically", () => {
    const events = [
      event("past-recent", "2026-12-13"),
      event("upcoming-later", "2026-12-16"),
      event("today", "2026-12-14"),
      event("past-earlier", "2026-12-01"),
      event("upcoming-sooner", "2026-12-15"),
    ];

    const result = classifyEvents(events, new Date(2026, 11, 14, 18));

    expect(result.upcoming.map(({ id }) => id)).toEqual([
      "today",
      "upcoming-sooner",
      "upcoming-later",
    ]);
    expect(result.past.map(({ id }) => id)).toEqual(["past-recent", "past-earlier"]);
    expect(events.map(({ id }) => id)).toEqual([
      "past-recent",
      "upcoming-later",
      "today",
      "past-earlier",
      "upcoming-sooner",
    ]);
  });

  it("keeps sample event identification on upcoming sample entries", () => {
    const result = classifyEvents([event("sample", "2026-12-15")], new Date(2026, 11, 14));
    expect(result.upcoming[0].isSample).toBe(true);
  });
});
