"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "failed";

/** How long the confirmation stays visible (requirement: at least 2 seconds). */
export const COPIED_DURATION_MS = 2500;

export interface UseCopyTextReturn {
  state: CopyState;
  /** The text of the last copy attempt (shown in the fallback box on failure). */
  text: string;
  /** Copy `value` to the clipboard. */
  copy: (value: string) => Promise<void>;
  /** Attach to the read-only fallback box so its text is selected when it appears. */
  fallbackRef: React.RefObject<HTMLTextAreaElement | HTMLInputElement | null>;
}

/**
 * Clipboard copy with a "copied" state that clears after COPIED_DURATION_MS and a
 * "failed" state that drives a read-only fallback box. Shared by "Copy job brief"
 * and "Copy link to this page".
 */
export function useCopyText(): UseCopyTextReturn {
  const [state, setState] = useState<CopyState>("idle");
  const [text, setText] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const fallbackRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
    };
  }, [clearTimer]);

  // Select the text when the manual-copy fallback appears.
  useEffect(() => {
    if (state === "failed" && fallbackRef.current) {
      fallbackRef.current.focus();
      fallbackRef.current.select();
    }
  }, [state]);

  const copy = useCallback(
    async (value: string) => {
      clearTimer();
      setText(value);
      let ok = false;
      try {
        const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
        if (clipboard && typeof clipboard.writeText === "function") {
          await clipboard.writeText(value);
          ok = true;
        }
      } catch {
        ok = false;
      }
      if (!mountedRef.current) return;
      if (ok) {
        setState("copied");
        timeoutRef.current = setTimeout(() => {
          timeoutRef.current = null;
          if (mountedRef.current) setState("idle");
        }, COPIED_DURATION_MS);
      } else {
        setState("failed");
      }
    },
    [clearTimer],
  );

  return { state, text, copy, fallbackRef };
}
