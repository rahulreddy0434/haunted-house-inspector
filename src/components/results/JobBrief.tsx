"use client";

import { CopyBriefButton } from "@/components/results/CopyBriefButton";
import { Card } from "@/components/ui/Card";
import { CARD_14 } from "@/components/ui/styles";
import type { UrgencyLevel } from "@/types/inspection";

export interface JobBriefProps {
  jobBrief: string;
  urgency: UrgencyLevel;
}

export function JobBrief({ jobBrief, urgency }: JobBriefProps) {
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

      <CopyBriefButton jobBrief={jobBrief} />
    </Card>
  );
}
