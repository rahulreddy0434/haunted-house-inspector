import { describe, expect, it } from "vitest";
import { bookingCountdownText } from "@/lib/jobs/bookingCountdown";

const UTC = "UTC";
const TO = "America/Toronto";

describe("bookingCountdownText", () => {
  it("returns Today for a later time on the same day", () => {
    expect(bookingCountdownText("2026-06-10T18:00:00Z", new Date("2026-06-10T09:00:00Z"), UTC)).toBe("Today");
  });

  it("returns Today when booked equals now", () => {
    expect(bookingCountdownText("2026-06-10T09:00:00Z", new Date("2026-06-10T09:00:00Z"), UTC)).toBe("Today");
  });

  it("returns Tomorrow for the next calendar day", () => {
    expect(bookingCountdownText("2026-06-11T08:00:00Z", new Date("2026-06-10T09:00:00Z"), UTC)).toBe("Tomorrow");
  });

  it("returns In N days for later days", () => {
    const now = new Date("2026-06-10T09:00:00Z");
    expect(bookingCountdownText("2026-06-13T09:00:00Z", now, UTC)).toBe("In 3 days");
    expect(bookingCountdownText("2026-06-20T23:00:00Z", now, UTC)).toBe("In 10 days");
  });

  it("returns passed for earlier today and yesterday", () => {
    const now = new Date("2026-06-10T09:00:00Z");
    expect(bookingCountdownText("2026-06-10T08:00:00Z", now, UTC)).toBe("The booked time has passed.");
    expect(bookingCountdownText("2026-06-09T12:00:00Z", now, UTC)).toBe("The booked time has passed.");
  });

  it("returns undefined for unparseable input", () => {
    expect(bookingCountdownText("not a date", new Date(), UTC)).toBeUndefined();
    expect(bookingCountdownText("", new Date(), UTC)).toBeUndefined();
  });

  it("handles midnight edges", () => {
    // Booked 00:10 next day, now 23:30 the evening before: Tomorrow
    expect(bookingCountdownText("2026-06-11T00:10:00Z", new Date("2026-06-10T23:30:00Z"), UTC)).toBe("Tomorrow");
    // Booked 23:30, now 00:10 next day: passed
    expect(bookingCountdownText("2026-06-10T23:30:00Z", new Date("2026-06-11T00:10:00Z"), UTC)).toBe(
      "The booked time has passed.",
    );
    // Booked 23:59 today, now 00:01 today: Today
    expect(bookingCountdownText("2026-06-10T23:59:00Z", new Date("2026-06-10T00:01:00Z"), UTC)).toBe("Today");
  });

  it("counts calendar days across the Toronto fall back (2026-11-01)", () => {
    // Oct 31 evening local (EDT, UTC-4)
    const now = new Date("2026-10-31T22:00:00-04:00");
    expect(bookingCountdownText("2026-11-01T09:00:00-05:00", now, TO)).toBe("Tomorrow");
    expect(bookingCountdownText("2026-11-02T09:00:00-05:00", now, TO)).toBe("In 2 days");
  });

  it("counts calendar days across the Toronto spring forward (2027-03-14)", () => {
    // Mar 13 evening local (EST, UTC-5)
    const now = new Date("2027-03-13T22:00:00-05:00");
    expect(bookingCountdownText("2027-03-14T09:00:00-04:00", now, TO)).toBe("Tomorrow");
    expect(bookingCountdownText("2027-03-15T09:00:00-04:00", now, TO)).toBe("In 2 days");
    // Late evening Mar 13 to 00:30 Mar 15 is still two calendar days
    expect(bookingCountdownText("2027-03-15T00:30:00-04:00", now, TO)).toBe("In 2 days");
  });

  it("uses the explicit zone when the UTC date differs from the local date", () => {
    // 2026-06-11T02:00Z is 2026-06-10 22:00 in Toronto (EDT)
    const now = new Date("2026-06-11T02:00:00Z");
    const booked = "2026-06-11T12:00:00Z"; // 08:00 on Jun 11 in Toronto
    expect(bookingCountdownText(booked, now, UTC)).toBe("Today");
    expect(bookingCountdownText(booked, now, TO)).toBe("Tomorrow");
  });

  it("uses a zone ahead of UTC (Pacific/Auckland)", () => {
    // now: Jun 10 20:00Z = Jun 11 08:00 NZST; booked Jun 11 05:00Z = Jun 11 17:00 NZST
    const now = new Date("2026-06-10T20:00:00Z");
    expect(bookingCountdownText("2026-06-11T05:00:00Z", now, "Pacific/Auckland")).toBe("Today");
    expect(bookingCountdownText("2026-06-11T05:00:00Z", now, UTC)).toBe("Tomorrow");
  });
});
