import Link from 'next/link';
import type { ProJobListItem } from '@/types/job';
import { UrgencyBadge } from '@/components/results/UrgencyBadge';
import { Cobweb } from '@/components/ui/haunted/Cobweb';
import { TradeText } from '@/components/ui/haunted/TradeText';
import { BookingCountdownLine } from '@/components/ui/BookingCountdownLine';
import { TimeText } from '@/components/ui/TimeText';
import { BODY, CARD_14, HEADING, MUTED } from '@/components/ui/styles';
import { PRO_STATUS_LABEL } from '@/lib/jobs/copy';

export interface JobListItemProps {
  job: ProJobListItem;
}

/** Phone card. Shown below 1024 px; the parent list is `lg:hidden`. */
export function JobListItem({ job }: JobListItemProps) {
  const emergency = job.urgency === 'emergency';
  const showTrade = !emergency && job.trade !== null;
  const status = PRO_STATUS_LABEL[job.status];
  return (
    <li>
      <Link
        data-card=""
        href={`/pro/jobs/${encodeURIComponent(job.id)}`}
        aria-label={`${job.location}, ${status}`}
        className={`${CARD_14} flex flex-col gap-2 hover:border-normal-accent active:border-normal-accent-hover haunted:hover:border-haunted-accent haunted:active:border-haunted-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg ${
          emergency ? '!bg-normal-emergency-row haunted:!bg-haunted-surface' : ''
        }`}
      >
        <Cobweb />
        <span className="flex flex-wrap items-center gap-2">
          <UrgencyBadge urgency={job.urgency} />
          {showTrade && job.trade !== null ? (
            <TradeText trade={job.trade} className={HEADING} />
          ) : emergency ? (
            <span className={HEADING}>{'\u2014'}</span>
          ) : null}
        </span>
        <span className={`${BODY} whitespace-pre-wrap break-words`}>{job.location}</span>
        <span className={`${MUTED} flex flex-wrap items-center gap-x-3 gap-y-1`}>
          <TimeText iso={job.createdAt} />
          <span>{status}</span>
        </span>
        {!emergency && job.status === 'booked' ? (
          <BookingCountdownLine iso={job.bookedSlot} as="span" />
        ) : null}
      </Link>
    </li>
  );
}
