/**
 * Splits a UTC ISO timestamp into the parts the booking cards show, in the viewer's
 * time zone. Invalid input never throws; the raw string is returned as the day.
 */
export interface SlotParts {
  /** e.g. "Monday, November 16" */
  day: string;
  /** e.g. "9:00 AM EST" */
  time: string;
}

export function formatSlotParts(iso: string, locale?: string | string[]): SlotParts {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return { day: iso, time: '' };
    const day = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(date);
    const time = new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(date);
    return { day, time };
  } catch {
    return { day: iso, time: '' };
  }
}

/** "Monday, November 16 at 9:00 AM EST" */
export function formatSlotSentence(iso: string, locale?: string | string[]): string {
  const { day, time } = formatSlotParts(iso, locale);
  return time === '' ? day : `${day} at ${time}`;
}
