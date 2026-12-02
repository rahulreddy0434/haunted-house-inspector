"use client";
import { useCallback, type ReactNode } from "react";
import Link from "next/link";
import { useInspection } from "@/hooks/useInspection";
import { useStatusPolling } from "@/hooks/useStatusPolling";
import { useStickyPanel } from "@/hooks/useStickyPanel";
import { ChatPanel } from "@/components/ui/chat/ChatPanel";
import { viewFromChat } from "@/lib/jobs/views";
import type { BookingData } from "@/types/chat";
import type { InspectionResult } from "@/types/inspection";
import type { JobStatus } from "@/types/job";
import { RESULTS_LAYOUT, type ResultsSectionId } from "@/lib/layout/sections";
import { EmergencyScope } from "@/components/ui/haunted/EmergencyScope";
import { GhostTradeLabel } from "@/components/ui/haunted/GhostTradeLabel";
import { StateText } from "@/components/ui/haunted/StateText";
import { ACCENT_TEXT, MUTED_TEXT, PAGE_TITLE } from "@/components/ui/styles";
import { RESULTS_PAGE_NOTICE } from "@/lib/jobs/copy";
import { emergencyReasonSentence } from "@/lib/emergency/reasons";
import { EmergencyBanner } from "./EmergencyBanner";
import { EmergencyReasonLine } from "./EmergencyReasonLine";
import { UrgencyBadge } from "./UrgencyBadge";
import { UrgencyMeter } from "./UrgencyMeter";
import { CostRange } from "./CostRange";
import { JobBrief } from "./JobBrief";
import { CopyLinkButton } from "./CopyLinkButton";
import { ListCard } from "./ListCard";
import { TradeConfidenceCard } from "./TradeConfidenceCard";
import { JobTracker } from "./JobTracker";
import { BookingControls } from "./BookingControls";
import { HelpSection } from "@/components/ui/help/HelpSection";
export interface ResultsViewProps {
  id: string;
}
const PAGE = "mx-auto flex w-full max-w-2xl flex-col gap-4 p-6";
const TEXT = "text-normal-text haunted:text-haunted-text";
const LINK =
  "inline-block rounded-md border border-normal-accent-hover bg-normal-accent px-4 py-2 text-sm font-semibold text-normal-card hover:bg-normal-accent-hover active:bg-normal-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:border-haunted-accent haunted:bg-haunted-accent haunted:text-haunted-on-accent haunted:hover:bg-haunted-accent-hover haunted:active:bg-haunted-accent-hover haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg";
// Emergency page: one plain column at every width, Normal theme only (no `haunted:` classes).
const EMERGENCY_PAGE = "mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 py-6";
const EMERGENCY_LINK =
  "inline-flex min-h-[44px] items-center rounded-md border border-normal-accent-hover bg-normal-accent px-4 py-2 text-sm font-semibold text-normal-card no-underline hover:bg-normal-accent-hover active:bg-normal-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2";
// One column on phones; a centred 1120 px column from lg. DOM order is the phone order at every width.
const NORMAL_PAGE = "mx-auto flex w-full max-w-2xl flex-col gap-4 p-5 lg:max-w-[1120px]";
const NORMAL_COLUMNS = "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8";
const NORMAL_COLUMN = "flex min-w-0 flex-col gap-4";
const BACK_LINK = `flex min-h-[32px] items-center gap-1.5 text-sm font-semibold no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg ${ACCENT_TEXT}`;
function NewInspectionLink() {
  return (
    <div>
      <Link href="/" className={LINK}>
        Start a new inspection
      </Link>
    </div>
  );
}

/** "Start a new inspection" at the top of the normal result page, with a back arrow. */
function BackLink() {
  return (
    <Link href="/" className={BACK_LINK}>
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
      Start a new inspection
    </Link>
  );
}

interface NormalResultProps {
  id: string;
  result: InspectionResult;
  urgency: InspectionResult["urgency"];
  markEmergency: () => void;
}

/**
 * The non-emergency page. It owns the status polling so the status text, the
 * booking controls and the chat panel all read the same `polling.view`.
 * It is mounted only for a non-emergency result, so an emergency result never
 * starts a status request.
 */
function NormalResult({ id, result, urgency, markEmergency }: NormalResultProps) {
  const polling = useStatusPolling(id, { onEmergency: markEmergency });
  const { applyView } = polling;
  const sticky = useStickyPanel<HTMLDivElement>();

  const handleJobChange = useCallback(
    (next: { status: Exclude<JobStatus, "emergency">; booking: BookingData }) => {
      applyView(viewFromChat(next.status, next.booking));
    },
    [applyView],
  );
  const handleChatEmergency = useCallback((reasonSentence?: string) => {
    applyView(viewFromChat("emergency", {}, reasonSentence));
  }, [applyView]);

  // One node per Layout_Definition slot. The order comes from RESULTS_LAYOUT.phone.
  // Slots for the meter (5.2), tracker (5.3/6.2/6.3) and notice copy button keep their
  // existing components until those tasks replace them.
  const sections: Record<ResultsSectionId, ReactNode> = {
    "back-link": <BackLink />,
    // Tight gap (10 px) between the badge, the title and the diagnosis line, as in the mockup.
    "urgency-meter": (
      <div className="-mb-1.5">
        <UrgencyMeter urgency={urgency as Exclude<typeof urgency, "emergency">} />
      </div>
    ),
    "issue-title": (
      <>
        <GhostTradeLabel trade={result.trade} />
        <h1 className={`${PAGE_TITLE} -mb-1.5 break-words leading-[30px] tracking-[-0.3px]`}>
          {result.likelyIssue}
        </h1>
      </>
    ),
    "likely-diagnosis-line": (
      <p className={`text-sm leading-5 ${MUTED_TEXT}`}>This is a likely diagnosis, not a certain one.</p>
    ),
    "who-to-call": <TradeConfidenceCard trade={result.trade} confidence={result.confidence} />,
    "likely-cost": (
      <CostRange
        costRangeLow={result.costRangeLow}
        costRangeHigh={result.costRangeHigh}
        urgency={urgency}
      />
    ),
    "job-brief": <JobBrief jobBrief={result.jobBrief} urgency={urgency} />,
    questions: (
      <ListCard
        id="questions-heading"
        heading="Questions a tradesperson may ask"
        items={result.followUpQuestions}
        ordered
      />
    ),
    "safe-things":
      result.diySteps.length > 0 ? (
        <ListCard id="safe-things-heading" heading="Safe things you can do now" items={result.diySteps} />
      ) : null,
    chat: polling.gone ? null : (
      <ChatPanel
        side="homeowner"
        jobId={id}
        status={polling.view?.status ?? null}
        onJobChange={handleJobChange}
        onEmergency={handleChatEmergency}
      />
    ),
    "job-tracker": <JobTracker id={id} polling={polling} />,
    booking: <BookingControls id={id} polling={polling} />,
    "notice-copy-link": (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className={`text-sm ${MUTED_TEXT}`}>{RESULTS_PAGE_NOTICE}</p>
        <CopyLinkButton />
      </div>
    ),
    help: polling.view?.status === "emergency" ? null : <HelpSection page="/inspect" jobId={id} />,
  };

  // Wraps a slot in a data-section element so tests can read the DOM order. Empty slots render nothing.
  const slot = (section: ResultsSectionId) =>
    sections[section] == null ? null : (
      <div key={section} data-section={section} className="min-w-0">
        {sections[section]}
      </div>
    );

  // DOM order: back-link, left column, right column, help (RESULTS_LAYOUT.phone). No CSS reordering.
  return (
    <main className={NORMAL_PAGE}>
      {slot("back-link")}
      <div className={NORMAL_COLUMNS}>
        <div className={NORMAL_COLUMN}>{RESULTS_LAYOUT.desktop.left.map(slot)}</div>
        <div ref={sticky.ref} className={[NORMAL_COLUMN, sticky.className].filter(Boolean).join(" ")}>
          {RESULTS_LAYOUT.desktop.right.map(slot)}
        </div>
      </div>
      {slot("help")}
    </main>
  );
}

export function ResultsView({ id }: ResultsViewProps) {
  const { result, loading, error, notFound, markEmergency } = useInspection(id);
  if (!result) {
    if (notFound) {
      return (
        <main className={PAGE}>
          <p className={`text-lg font-semibold ${TEXT}`}>Result could not be found</p>
          <NewInspectionLink />
          <HelpSection page="/inspect" jobId={id} />
        </main>
      );
    }
    if (error) {
      return (
        <main className={PAGE}>
          <p role="alert" className="text-base font-medium text-normal-emergency haunted:text-haunted-error">
            {error}
          </p>
          <NewInspectionLink />
          <HelpSection page="/inspect" jobId={id} />
        </main>
      );
    }
    // loading (or the brief moment before the first load starts)
    void loading;
    return (
      <main className={PAGE}>
        <StateText
          plain="Loading your result…"
          hauntedKey="resultLoading"
          role="status"
          className={TEXT}
        />
      </main>
    );
  }
  const isEmergency = result.urgency === "emergency" || result.isEmergency;
  const urgency = isEmergency ? "emergency" : result.urgency;
  if (isEmergency) {
    return (
      <main className={EMERGENCY_PAGE}>
        <EmergencyScope />
        <div className="flex flex-col gap-3">
          <EmergencyBanner urgency="emergency" />
          <EmergencyReasonLine sentence={emergencyReasonSentence(result.emergencyRule)} />
        </div>
        <div className="flex flex-col gap-2.5">
          <div>
            <UrgencyBadge urgency="emergency" />
          </div>
          <h1 className="break-words text-2xl font-bold leading-[30px] tracking-[-0.3px] text-normal-text">
            Possible emergency
          </h1>
        </div>
        <div>
          <Link href="/" className={EMERGENCY_LINK}>
            Start a new inspection
          </Link>
        </div>
      </main>
    );
  }
  return <NormalResult id={id} result={result} urgency={urgency} markEmergency={markEmergency} />;
}
