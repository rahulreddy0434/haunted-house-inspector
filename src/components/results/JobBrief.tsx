"use client";

import { useCallback } from "react";
import { useCopyText } from "@/hooks/useCopyText";
import { Card } from "@/components/ui/Card";
import { CARD_14, SECONDARY_BUTTON } from "@/components/ui/styles";
import type { UrgencyLevel } from "@/types/inspection";

export interface JobBriefProps {
  jobBrief: string;
  urgency: UrgencyLevel;
}

export function JobBrief({ jobBrief, urgency }: JobBriefProps) {
  const { state: copyState, copy, fallbackRef } = useCopyText();
  const handleCopy = useCallback(() => copy(jobBrief), [copy, jobBrief]);

  if (urgency === "emergency") return null;

  return (
    <Card
      as="section"
      tone="bare"
      aria-labelledby="job-brief-heading"
      className={`${CARD_14} flex flex-col gap-2.5`}
    >
      <h2 id="job-brief-heading" className="text-base font-semibold">
        Job brief for the tradesperson
      </h2>

      <p className="whitespace-pre-wrap text-sm leading-[21px]">{jobBrief}</p>

      <button
        type="button"
        onClick={handleCopy}
        className={`flex min-h-[44px] items-center gap-2 self-start rounded-[10px] px-3.5 text-sm font-semibold ${SECONDARY_BUTTON}`}
      >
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
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h8" />
        </svg>
        Copy job brief
      </button>

      <div aria-live="polite" role="status" className="text-sm font-medium empty:hidden">
        {copyState === "copied" && (
          <span className="text-badge-monitor-text haunted:text-haunted-ok">Copied!</span>
        )}
        {copyState === "failed" && (
          <span className="text-normal-emergency haunted:text-haunted-error">
            Copying didn&apos;t work. Select the text below and copy it yourself.
          </span>
        )}
      </div>

      {copyState === "failed" && (
        <textarea
          ref={fallbackRef as React.RefObject<HTMLTextAreaElement>}
          readOnly
          rows={6}
          value={jobBrief}
          aria-label="Job brief text to copy"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2 w-full rounded-md border border-normal-muted bg-normal-card p-2 text-sm text-normal-text focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent haunted:border-haunted-border haunted:bg-haunted-field haunted:text-haunted-text haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg"
        />
      )}
    </Card>
  );
}
