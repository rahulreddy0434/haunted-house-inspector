'use client';

import { useEffect, useState } from 'react';
import { bookingCountdownText, type BookingCountdownText } from '@/lib/jobs/bookingCountdown';

/**
 * The countdown line for a booked time, or undefined. It is undefined on the server and on
 * the first client render so hydration matches; the text appears after mount, using the
 * browser's time zone and the current time. A bad time zone (RangeError) gives no line.
 */
export function useBookingCountdown(bookedIso: string | undefined): BookingCountdownText | undefined {
  const [text, setText] = useState<BookingCountdownText | undefined>(undefined);

  useEffect(() => {
    if (bookedIso === undefined) {
      setText(undefined);
      return;
    }
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setText(bookingCountdownText(bookedIso, new Date(), timeZone));
    } catch (error: unknown) {
      if (!(error instanceof RangeError)) throw error;
      setText(undefined);
    }
  }, [bookedIso]);

  return text;
}
