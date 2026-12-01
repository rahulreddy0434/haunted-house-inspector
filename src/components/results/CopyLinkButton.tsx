"use client";

import { useCallback } from "react";
import { useCopyText } from "@/hooks/useCopyText";
import { SECONDARY_BUTTON } from "@/components/ui/styles";

export const COPY_LINK_LABEL = "Copy link to this page";
export const COPY_LINK_DONE = "Link copied";

const FALLBACK_BOX =
  "w-full rounded-md border border-normal-muted bg-normal-card p-2 text-sm text-normal-text focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent haunted:border-haunted-border haunted:bg-haunted-field haunted:text-haunted-text haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg";

/**
 * Copies the address of the current page. Shows "Link copied" in a polite live
 * region, or a read-only box with the address selected when copying fails.
 */
export function CopyLinkButton() {
  const { state, text, copy, fallbackRef } = useCopyText();
  const handleCopy = useCallback(() => copy(window.location.href), [copy]);

  return (
    <div className="flex flex-col gap-2">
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
          <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
          <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
        </svg>
        {COPY_LINK_LABEL}
      </button>

      <div aria-live="polite" className="text-sm font-medium empty:hidden">
        {state === "copied" && (
          <span className="text-badge-monitor-text haunted:text-haunted-ok">{COPY_LINK_DONE}</span>
        )}
        {state === "failed" && (
          <span className="text-normal-emergency haunted:text-haunted-error">
            Copying didn&apos;t work. Select the address below and copy it yourself.
          </span>
        )}
      </div>

      {state === "failed" && (
        <input
          ref={fallbackRef as React.RefObject<HTMLInputElement>}
          type="text"
          readOnly
          value={text}
          aria-label="Page address to copy"
          onFocus={(e) => e.currentTarget.select()}
          className={FALLBACK_BOX}
        />
      )}
    </div>
  );
}
