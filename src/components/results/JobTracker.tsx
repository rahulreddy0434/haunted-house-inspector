'use client';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StateText } from '@/components/ui/haunted/StateText';
import { BODY, ERROR_TEXT, HEADING, MUTED } from '@/components/ui/styles';
import { StatusPanelBody } from '@/components/results/StatusPanel';
import type { UseStatusPollingReturn } from '@/hooks/useStatusPolling';
import {
  HOMEOWNER_STATUS_TEXT,
  STATUS_REFRESH_FAILED,
  STATUS_SAFETY_LINE,
} from '@/lib/jobs/copy';
import { trackerViewFromStatus, type TrackerStepState } from '@/lib/jobs/trackerView';

export interface JobTrackerProps {
  id: string;
  /** The polling object of the page. The tracker reads it and never polls by itself. */
  polling: UseStatusPollingReturn;
}

const FIRST_LOAD_TEXT = 'Checking your job status…';
const UPDATES_NOTE = 'Updates every 30 seconds.';
const PLAIN_TEXT = 'whitespace-pre-wrap break-words';

const MARK_BASE = 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full';
const MARK_DONE =
  'border border-normal-accent bg-normal-accent text-normal-card haunted:border-haunted-accent haunted:bg-haunted-accent haunted:text-haunted-on-accent';
const MARK_CURRENT =
  'border-2 border-normal-accent bg-normal-card text-normal-accent haunted:border-haunted-accent haunted:bg-haunted-field haunted:text-haunted-accent';
const MARK_UPCOMING =
  'border border-normal-muted bg-normal-card haunted:border-haunted-border haunted:bg-haunted-field';

function StepMark({ state }: { state: TrackerStepState['state'] }) {
  if (state === 'done') {
    return (
      <span aria-hidden="true" className={`${MARK_BASE} ${MARK_DONE}`}>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12l5 5 9-10" />
        </svg>
      </span>
    );
  }
  if (state === 'current') {
    return (
      <span aria-hidden="true" className={`${MARK_BASE} ${MARK_CURRENT}`}>
        <span className="h-2.5 w-2.5 rounded-full bg-current" />
      </span>
    );
  }
  return <span aria-hidden="true" className={`${MARK_BASE} ${MARK_UPCOMING}`} />;
}

function Steps({ steps }: { steps: readonly TrackerStepState[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map((step) => (
        <li
          key={step.label}
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="flex items-center gap-3"
        >
          <StepMark state={step.state} />
          <span className={`${BODY} ${step.state === 'current' ? 'font-bold' : ''}`}>
            {step.label}
            {step.state === 'done' ? <span className="sr-only"> (done)</span> : null}
          </span>
          {step.state === 'current' ? (
            <span className={`${MUTED} font-semibold`}>Current step</span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/**
 * The homeowner's job tracker: four steps, the status text, the update note and
 * the Refresh button. It reads the page's polling object. An emergency view is
 * handed to StatusPanelBody, which keeps the emergency handling in one place.
 */
export function JobTracker({ id, polling }: JobTrackerProps) {
  const { view, loaded, updateFailed, refreshing, gone, refresh } = polling;

  if (view?.status === 'emergency') {
    return <StatusPanelBody id={id} polling={polling} hideBooking />;
  }
  if (gone) return null;

  const failedFirstLoad = view === null && loaded && updateFailed;
  const polls =
    failedFirstLoad ||
    view?.status === 'new' ||
    view?.status === 'info_requested' ||
    view?.status === 'accepted';

  const tracker = view === null ? null : trackerViewFromStatus(view.status, view.status === 'declined' ? view.reason : undefined);

  let statusText: string | null = null;
  if (view === null) {
    if (!loaded) statusText = FIRST_LOAD_TEXT;
  } else {
    statusText = HOMEOWNER_STATUS_TEXT[view.status];
  }

  return (
    <Card as="section" tone="status" aria-label="Job status" className="space-y-3">
      <h2 className={HEADING}>Job progress</h2>

      {tracker?.kind === 'steps' ? <Steps steps={tracker.steps} /> : null}

      {statusText !== null ? (
        <div
          key={view?.status ?? 'loading'}
          role="status"
          tabIndex={-1}
          className={`${BODY} font-medium focus:outline-none`}
        >
          {view === null ? (
            <StateText plain={statusText} hauntedKey="statusChecking" />
          ) : (
            statusText
          )}
        </div>
      ) : null}

      {tracker?.kind === 'end' ? (
        <div className="space-y-3">
          {tracker.reason ? <p className={`${BODY} ${PLAIN_TEXT}`}>{tracker.reason}</p> : null}
          <p className={MUTED}>{STATUS_SAFETY_LINE}</p>
        </div>
      ) : null}

      {updateFailed ? (
        <p role="alert" className={`text-sm ${ERROR_TEXT}`}>
          {STATUS_REFRESH_FAILED}
        </p>
      ) : null}

      {polls ? (
        <div className="space-y-2">
          <p className={MUTED}>{UPDATES_NOTE}</p>
          <Button variant="secondary" onClick={refresh} disabled={refreshing}>
            Refresh
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
