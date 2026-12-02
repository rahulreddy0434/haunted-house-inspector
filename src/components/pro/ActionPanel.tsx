'use client';

import type { ReactNode } from 'react';
import { AcceptForm } from '@/components/pro/AcceptForm';
import { DeclineForm } from '@/components/pro/DeclineForm';
import { BookingCountdownLine } from '@/components/ui/BookingCountdownLine';
import { Card } from '@/components/ui/Card';
import { TimeText } from '@/components/ui/TimeText';
import { BODY, ERROR_TEXT, HEADING } from '@/components/ui/styles';
import { useProActions } from '@/hooks/useProActions';
import type { UseProActionsResult } from '@/hooks/useProActions';
import type { JobStatus, ProJobDetailActive } from '@/types/job';

export interface ActionPanelProps {
  id: string;
  status: JobStatus;
  /** Called with the new status after a successful action. */
  onDone: (status: JobStatus) => void;
  /** Called on 409 so the detail can reload and match the real status. */
  onConflict: () => void;
  /** Called on 401 so the access code form can be shown. */
  onUnauthorized: () => void;
}

const DIVIDER = 'h-px bg-normal-card-border haunted:bg-haunted-border';

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className={`text-sm ${ERROR_TEXT}`}>
      {message}
    </p>
  );
}

/** Decline control for the Pro job page (rendered before the booking controls). */
export function DeclineSection({ actions }: { actions: UseProActionsResult }) {
  const { pending, message, failedPath, send } = actions;
  return (
    <Card as="section" aria-labelledby="pro-decline-heading" className="space-y-6">
      <h2 id="pro-decline-heading" className={HEADING}>
        Can&apos;t take this job?
      </h2>
      <DeclineForm
        pending={pending}
        onSubmit={(reason) => void send('decline', reason.trim() ? { reason } : {})}
      />
      {message && failedPath === 'decline' ? <ErrorMessage message={message} /> : null}
    </Card>
  );
}

/** Accept form for the Pro job page; the form's own legend names the card. */
export function AcceptSection({ actions }: { actions: UseProActionsResult }) {
  const { pending, message, failedPath, send } = actions;
  return (
    <Card as="section" aria-label="Accept and offer times" className="space-y-6">
      <AcceptForm pending={pending} onSubmit={(slots) => void send('accept', { slots })} />
      {message && failedPath !== 'decline' ? <ErrorMessage message={message} /> : null}
    </Card>
  );
}

/** Decline control first, then the accept control last, each with its own error. */
function RespondForms({ actions }: { actions: UseProActionsResult }) {
  const { pending, message, failedPath, send } = actions;
  return (
    <>
      <DeclineForm
        pending={pending}
        onSubmit={(reason) => void send('decline', reason.trim() ? { reason } : {})}
      />
      {message && failedPath === 'decline' ? <ErrorMessage message={message} /> : null}
      <div className={DIVIDER} />
      <AcceptForm pending={pending} onSubmit={(slots) => void send('accept', { slots })} />
      {message && failedPath !== 'decline' ? <ErrorMessage message={message} /> : null}
    </>
  );
}

/** Heading plus the decline and accept controls, for a job that is `new` or `info_requested`. */
function RespondCard({ children }: { children: ReactNode }) {
  return (
    <Card as="section" aria-labelledby="pro-respond-heading" className="flex flex-col gap-4">
      <h2 id="pro-respond-heading" className="text-base font-semibold text-normal-text haunted:text-haunted-text">
        Respond to this job
      </h2>
      {children}
    </Card>
  );
}

/**
 * The whole Respond_Panel for the Pro job page: the forms while the job is `new` or
 * `info_requested`, otherwise the offered slots, booked slot or decline reason.
 */
export function RespondPanel({
  job,
  actions,
}: {
  job: ProJobDetailActive;
  actions: UseProActionsResult;
}) {
  if (job.status === 'new' || job.status === 'info_requested') {
    return (
      <RespondCard>
        <RespondForms actions={actions} />
      </RespondCard>
    );
  }

  if (job.status === 'accepted') {
    const slots = [...(job.offeredSlots ?? [])].sort((a, b) => Date.parse(a) - Date.parse(b));
    return (
      <RespondCard>
        <div>
          <h3 className="text-sm font-bold">Times you offered</h3>
          {slots.length > 0 ? (
            <ul className={`mt-1 list-disc space-y-1 pl-5 ${BODY}`}>
              {slots.map((slot) => (
                <li key={slot}>
                  <TimeText iso={slot} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </RespondCard>
    );
  }

  if (job.status === 'booked') {
    return (
      <RespondCard>
        <div>
          <h3 className="text-sm font-bold">Booked time</h3>
          {job.bookedSlot ? (
            <>
              <p className={BODY}>
                <TimeText iso={job.bookedSlot} />
              </p>
              <BookingCountdownLine iso={job.bookedSlot} />
            </>
          ) : null}
        </div>
      </RespondCard>
    );
  }

  if (job.status === 'declined') {
    if (!job.declineReason) return null;
    return (
      <RespondCard>
        <div>
          <h3 className="text-sm font-bold">Reason you gave</h3>
          <p className={`${BODY} whitespace-pre-wrap break-words`}>{job.declineReason}</p>
        </div>
      </RespondCard>
    );
  }

  return null;
}

export function ActionPanel({ id, status, onDone, onConflict, onUnauthorized }: ActionPanelProps) {
  const actions = useProActions(id, { onDone, onConflict, onUnauthorized });

  if (status !== 'new' && status !== 'info_requested') return null;

  return (
    <RespondCard>
      <RespondForms actions={actions} />
    </RespondCard>
  );
}
