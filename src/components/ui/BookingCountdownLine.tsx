'use client';

import { MUTED_TEXT } from '@/components/ui/styles';
import { useBookingCountdown } from '@/hooks/useBookingCountdown';

export interface BookingCountdownLineProps {
  /** UTC ISO booked time. Nothing is shown when it is missing. */
  iso: string | undefined;
  /** Tag to render: a block `p` (default) or an inline-block `span` inside a link. */
  as?: 'p' | 'span';
}

/** One small muted line under a booked time. Never rendered for emergency jobs: callers pass nothing. */
export function BookingCountdownLine({ iso, as = 'p' }: BookingCountdownLineProps) {
  const text = useBookingCountdown(iso);
  if (text === undefined) return null;
  const className = `text-[13px] leading-[18px] ${MUTED_TEXT}${as === 'span' ? ' block' : ''}`;
  return as === 'span' ? (
    <span data-testid="booking-countdown" className={className}>
      {text}
    </span>
  ) : (
    <p data-testid="booking-countdown" className={className}>
      {text}
    </p>
  );
}
