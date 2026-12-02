import Link from 'next/link';
import type { ProJobListItem } from '@/types/job';
import { UrgencyBadge } from '@/components/results/UrgencyBadge';
import { BookingCountdownLine } from '@/components/ui/BookingCountdownLine';
import { TimeText } from '@/components/ui/TimeText';
import { ACCENT_TEXT, CARD_14 } from '@/components/ui/styles';
import { PRO_STATUS_LABEL } from '@/lib/jobs/copy';

export const EMERGENCY_TRADE_DASH = '\u2014';

export interface JobTableProps {
  jobs: ProJobListItem[];
}

const HEAD_CELL =
  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-normal-text haunted:text-haunted-muted';
const CELL = 'px-4 py-3.5 align-middle text-normal-text haunted:text-haunted-text';
const LINK = `font-semibold underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg ${ACCENT_TEXT}`;

/** Desktop table. Shown from 1024 px; `hidden` removes it from the accessibility tree below that. */
export function JobTable({ jobs }: JobTableProps) {
  return (
    <div className={`${CARD_14} hidden !p-0 lg:block`} data-testid="jobs-table">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-normal-table-head haunted:bg-haunted-field">
            <th scope="col" className={HEAD_CELL}>
              Urgency
            </th>
            <th scope="col" className={HEAD_CELL}>
              Where in the home
            </th>
            <th scope="col" className={HEAD_CELL}>
              Trade
            </th>
            <th scope="col" className={HEAD_CELL}>
              Received
            </th>
            <th scope="col" className={HEAD_CELL}>
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const emergency = job.urgency === 'emergency';
            const status = PRO_STATUS_LABEL[job.status];
            const trade = emergency || job.trade === null ? EMERGENCY_TRADE_DASH : job.trade;
            return (
              <tr
                key={job.id}
                className={`border-t border-normal-card-border haunted:border-haunted-border ${
                  emergency
                    ? 'bg-normal-emergency-row haunted:bg-haunted-field'
                    : 'bg-normal-card haunted:bg-haunted-surface'
                }`}
              >
                <td className={CELL}>
                  <UrgencyBadge urgency={job.urgency} />
                </td>
                <td className={`${CELL} min-w-0 break-words`}>
                  <Link
                    href={`/pro/jobs/${encodeURIComponent(job.id)}`}
                    aria-label={`${job.location}, ${status}`}
                    className={`${LINK} whitespace-pre-wrap break-words`}
                  >
                    {job.location}
                  </Link>
                </td>
                <td className={CELL}>{trade}</td>
                <td className={CELL}>
                  <TimeText iso={job.createdAt} />
                </td>
                <td className={`${CELL} font-medium`}>
                  {status}
                  {!emergency && job.status === 'booked' ? (
                    <BookingCountdownLine iso={job.bookedSlot} />
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
