/**
 * Booking countdown text (screens-polish, Requirement 19).
 * Pure function. Counts calendar days in the viewer's time zone, so it stays
 * correct across daylight saving changes. An invalid IANA zone throws a RangeError.
 */

export type BookingCountdownText =
  | "Today"
  | "Tomorrow"
  | `In ${number} days`
  | "The booked time has passed.";

const MS_PER_DAY = 86_400_000;

/** Day number (days since epoch) of the calendar date of `date` in `timeZone`. */
function calendarDayNumber(date: Date, timeZone: string | undefined): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const read = (type: string): number =>
    Number(parts.find((p) => p.type === type)?.value);
  return Math.round(Date.UTC(read("year"), read("month") - 1, read("day")) / MS_PER_DAY);
}

export function bookingCountdownText(
  bookedIso: string,
  now: Date,
  timeZone?: string,
): BookingCountdownText | undefined {
  const booked = new Date(bookedIso);
  if (Number.isNaN(booked.getTime()) || Number.isNaN(now.getTime())) return undefined;

  if (booked.getTime() < now.getTime()) return "The booked time has passed.";

  const days = calendarDayNumber(booked, timeZone) - calendarDayNumber(now, timeZone);
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}
