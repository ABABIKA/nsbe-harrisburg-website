import { describe, expect, it } from "vitest";
import { searchContent } from "./search";
import type { PortalContent } from "./content";

const now = new Date(2026, 11, 14);

const content: PortalContent = {
  events: [
    { id: "e1", title: "Weekly GBM", category: "General body meeting", date: "2026-12-15", time: "11:30 AM", location: "Olmsted E243", summary: "Meet the chapter.", isSample: true },
    { id: "e2", title: "Past GBM", category: "General body meeting", date: "2026-12-13", time: "11:30 AM", location: "Olmsted E243", summary: "Older chapter meeting.", isSample: true },
  ],
  opportunities: [
    { id: "o1", kind: "Internship", title: "Engineering Co-op Program", deadline: "April 30", url: "https://example.com" },
  ],
  resources: [
    { id: "r1", title: "Resume templates", summary: "Start from a clean engineering resume.", url: "https://example.com/r" },
  ],
};

describe("searchContent", () => {
  it("returns nothing for an empty or whitespace query", () => {
    expect(searchContent("", content, now)).toEqual([]);
    expect(searchContent("   ", content, now)).toEqual([]);
  });

  it("matches across events, opportunities, and resources, ignoring case", () => {
    const hits = searchContent("engineering", content, now);
    expect(hits.map((h) => h.id).sort()).toEqual(["o1", "r1"]);
    expect(searchContent("GBM", content, now).map((h) => h.id)).toEqual(["e1"]);
  });

  it("labels each hit with its section and a link inside the portal for events", () => {
    const [hit] = searchContent("gbm", content, now);
    expect(hit.section).toBe("Events");
    expect(hit.href).toBe("/portal/events");
  });

  it("returns nothing when nothing matches", () => {
    expect(searchContent("zzzz", content, now)).toEqual([]);
  });

  it("does not throw on regex characters in the query", () => {
    expect(searchContent("(.*[", content, now)).toEqual([]);
  });

  it("does not return past events that are absent from the member events page", () => {
    expect(searchContent("Past GBM", content, now).map((h) => h.id)).toEqual([]);
  });
});
