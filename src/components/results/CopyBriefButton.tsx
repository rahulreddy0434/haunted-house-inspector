"use client";

import { useCallback } from "react";
import { useCopyText } from "@/hooks/useCopyText";
import { SECONDARY_BUTTON } from "@/components/ui/styles";
import { CopyIcon } from "@/components/ui/CopyIcon";

export interface CopyBriefButtonProps {
  /** The job brief text to copy. */
  jobBrief: string;
}

/**
 * "Copy job brief" button, a polite confirmation, and the read-only fallback box
 * (text selected) when the clipboard is unavailable. Shared by the homeowner results
 * page and the Pro job page. Renders a fragment: the parent controls spacing.
 */
export function CopyBriefButton({ jobBrief }: CopyBriefButtonProps) {
  const { state: copyState, copy, fallbackRef } = useCopyText();
  const handleCopy = useCallback(() => copy(jobBrief), [copy, jobBrief]);

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className={`flex min-h-[44px] items-center gap-2 self-start rounded-[10px] px-3.5 text-sm font-semibold ${SECONDARY_BUTTON}`}
      >
        <CopyIcon />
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
    </>
  );
}
