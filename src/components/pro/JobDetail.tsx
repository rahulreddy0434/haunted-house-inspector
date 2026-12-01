'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessCodeForm } from '@/components/pro/AccessCodeForm';
import { RespondPanel } from '@/components/pro/ActionPanel';
import { ProChrome } from '@/components/pro/ProChrome';
import { AnswersSection, BriefSection, ConfidenceSection, TradeSection } from '@/components/pro/JobSections';
import { PhotoGallery } from '@/components/pro/PhotoGallery';
import { ProEmergencyView } from '@/components/pro/ProEmergencyView';
import { UrgencyBadge } from '@/components/results/UrgencyBadge';
import { Button } from '@/components/ui/Button';
import { ChatPanel } from '@/components/ui/chat/ChatPanel';
import { HelpSection } from '@/components/ui/help/HelpSection';
import { EmergencyScope } from '@/components/ui/haunted/EmergencyScope';
import { StateText } from '@/components/ui/haunted/StateText';
import { CostRange } from '@/components/results/CostRange';
import { TimeText } from '@/components/ui/TimeText';
import { ACCENT_TEXT, BODY, ERROR_TEXT, MUTED_TEXT, PAGE_TITLE, SECONDARY_BUTTON } from '@/components/ui/styles';
import { useStickyPanel } from '@/hooks/useStickyPanel';
import { useProActions } from '@/hooks/useProActions';
import { useProJob } from '@/hooks/useProJob';
import { resetProSession } from '@/hooks/proSession';
import { PRO_JOB_LAYOUT, type ProJobSectionId } from '@/lib/layout/sections';
import { PRO_STATUS_LABEL, SESSION_ENDED_NOTICE } from '@/lib/jobs/copy';
import type { ReactNode } from 'react';

export interface JobDetailProps {
  id: string;
}

const PAGE = 'mx-auto flex w-full max-w-2xl flex-col gap-4 p-6';
// Loaded non-emergency job: a centred 1120 px column from lg. The emergency view keeps PAGE (one plain column).
const JOB_PAGE = `${PAGE} lg:max-w-[1120px]`;
const COLUMNS = 'grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8';
const COLUMN = 'flex min-w-0 flex-col gap-4';
const LINK = `inline-block rounded-md px-4 py-2 text-sm font-semibold ${SECONDARY_BUTTON}`;
const BACK_LINK = `flex min-h-[36px] items-center gap-1.5 self-start text-sm font-semibold no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg ${ACCENT_TEXT}`;
const DISABLED_MESSAGE = "Tradesperson access isn't available right now.";

function BackLink() {
  return (
    <div>
      <Link href="/pro" className={LINK}>
        Back to jobs
      </Link>
    </div>
  );
}

export function JobDetail({ id }: JobDetailProps) {
  const { phase, job, error, sessionLost, reload, applyLive } = useProJob(id);
  const [forceForm, setForceForm] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const focusAfterLoadRef = useRef(false);

  // Move focus once the reloaded data has rendered.
  useEffect(() => {
    if (phase !== 'ready' || !focusAfterLoadRef.current) return;
    focusAfterLoadRef.current = false;
    statusRef.current?.focus({ preventScroll: true });
  }, [phase, job]);

  const handleActionDone = useCallback((): void => {
    focusAfterLoadRef.current = true;
    reload();
  }, [reload]);

  const handleUnauthorized = useCallback((): void => {
    setForceForm(true);
  }, []);

  const actions = useProActions(id, {
    onDone: handleActionDone,
    onConflict: handleActionDone,
    onUnauthorized: handleUnauthorized,
  });

  const handleEmergency = useCallback((reasonSentence?: string): void => {
    applyLive({
      status: 'emergency',
      booking: {},
      ...(reasonSentence !== undefined ? { reasonSentence } : {}),
    });
  }, [applyLive]);

  const handleLoginSuccess = useCallback((): void => {
    setForceForm(false);
    setLoggedOut(false);
    reload();
  }, [reload]);

  const handleDisabled = useCallback((): void => {
    setDisabled(true);
  }, []);

  const logOut = async (): Promise<void> => {
    try {
      await fetch('/api/pro/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // Show the form even if the request failed.
    }
    resetProSession();
    setLoggedOut(true);
    setForceForm(true);
  };

  const signedIn = !forceForm && (phase === 'ready' || phase === 'notFound');
  const chrome = <ProChrome loggedIn={signedIn} onLogout={() => void logOut()} />;

  if (phase === 'unauthorized' || forceForm) {
    if (disabled) {
      return (
        <div className={PAGE}>
          {chrome}
          <BackLink />
          <p role="alert" className={`${BODY} ${ERROR_TEXT}`}>
            {DISABLED_MESSAGE}
          </p>
          <HelpSection page="/pro/jobs" jobId={id} />
        </div>
      );
    }
    return (
      <div className={PAGE}>
      {chrome}
        <BackLink />
        <AccessCodeForm
          onSuccess={handleLoginSuccess}
          onDisabled={handleDisabled}
          notice={!loggedOut && (sessionLost || forceForm) ? SESSION_ENDED_NOTICE : undefined}
        />
        <HelpSection page="/pro/jobs" jobId={id} />
      </div>
    );
  }

  if (phase === 'notFound') {
    return (
      <div className={PAGE}>
      {chrome}
        <BackLink />
        <p className={`text-lg font-semibold ${BODY}`}>We couldn&apos;t find this job.</p>
        <div>
          <Link href="/pro" className={LINK}>
            Go to the job list
          </Link>
        </div>
        <HelpSection page="/pro/jobs" jobId={id} />
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className={PAGE}>
      {chrome}
        <BackLink />
        <p role="alert" className={`${BODY} ${ERROR_TEXT}`}>
          {error}
        </p>
        <div>
          <Button onClick={reload}>Try again</Button>
        </div>
        <HelpSection page="/pro/jobs" jobId={id} />
      </div>
    );
  }

  if (phase === 'loading' || !job) {
    return (
      <div className={PAGE}>
      {chrome}
        <BackLink />
        <StateText
          plain="Loading the job…"
          hauntedKey="jobLoading"
          role="status"
          className={BODY}
        />
      </div>
    );
  }

  if (job.status === 'emergency') {
    return (
      <div className={PAGE}>
      {chrome}
        <EmergencyScope />
        <BackLink />
        <h1 className={`${PAGE_TITLE} break-words`}>Job details</h1>
        <div>
          <UrgencyBadge urgency="emergency" />
        </div>
        <ProEmergencyView job={job} />
      </div>
    );
  }

  const sections: Record<ProJobSectionId, ReactNode> = {
    'job-brief': <BriefSection job={job} />,
    photos: job.photos.length > 0 ? <PhotoGallery photos={job.photos} /> : null,
    answers: <AnswersSection job={job} />,
    chat: (
      <ChatPanel
        side="tradesperson"
        jobId={job.id}
        status={job.status}
        onJobChange={applyLive}
        onEmergency={handleEmergency}
        onUnauthorized={handleUnauthorized}
      />
    ),
    trade: <TradeSection job={job} />,
    'likely-cost': (
      <CostRange
        costRangeLow={job.costRangeLow}
        costRangeHigh={job.costRangeHigh}
        urgency={job.urgency}
      />
    ),
    'ai-confidence': <ConfidenceSection job={job} />,
    'respond-panel':
      job.status === 'declined' && !job.declineReason ? null : (
        <RespondPanel job={job} actions={actions} />
      ),
    help: <HelpSection page="/pro/jobs" jobId={id} />,
  };

  return (
    <div className={JOB_PAGE}>
      {chrome}
      <Link href="/pro" className={BACK_LINK}>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        All jobs
      </Link>
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <UrgencyBadge urgency={job.urgency} />
          <p
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className="inline-flex items-center rounded-full bg-normal-table-head px-2.5 py-1 text-xs font-bold text-normal-text focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:bg-haunted-field haunted:text-haunted-text haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg"
          >
            {`Status: ${PRO_STATUS_LABEL[job.status]}`}
          </p>
        </div>
        <h1 className="break-words text-[28px] font-bold leading-[34px] tracking-[-0.4px] text-normal-text haunted:text-haunted-accent">
          {job.likelyIssue}
        </h1>
        <p className={`text-sm ${MUTED_TEXT}`}>
          Received <TimeText iso={job.createdAt} />
        </p>
      </div>
      <JobColumns sections={sections} />
    </div>
  );
}

/**
 * Left column, right column (the Sticky_Panel), then the Help_Section: the phone order of
 * PRO_JOB_LAYOUT at every width, with no CSS reordering. Mounted only for a loaded job so the
 * sticky panel element stays mounted while useStickyPanel measures it.
 */
function JobColumns({ sections }: { sections: Record<ProJobSectionId, ReactNode> }) {
  const sticky = useStickyPanel<HTMLDivElement>();
  const slot = (section: ProJobSectionId) =>
    sections[section] == null ? null : (
      <div key={section} data-section={section} className="min-w-0">
        {sections[section]}
      </div>
    );
  return (
    <>
      <div className={COLUMNS}>
        <div className={COLUMN}>{PRO_JOB_LAYOUT.desktop.left.map(slot)}</div>
        <div ref={sticky.ref} className={[COLUMN, sticky.className].filter(Boolean).join(' ')}>
          {PRO_JOB_LAYOUT.desktop.right.map(slot)}
        </div>
      </div>
      {slot('help')}
    </>
  );
}
