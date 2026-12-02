'use client';

import { useTheme } from '@/components/ThemeProvider';
import { mapTrade } from '@/lib/haunted/tradeMapper';
import { ArtBoundary } from './ArtBoundary';
import { GhostIcon } from './GhostIcon';

export interface GhostTradeLabelProps {
  /** The real trade from the result. The label always contains it, e.g. "Poltergeist (Plumber)". */
  trade: string;
}

/**
 * Ghost tag shown above the result title. Renders nothing unless the effective theme is
 * Haunted, so it never appears on an Emergency_Page.
 */
export function GhostTradeLabel({ trade }: GhostTradeLabelProps) {
  const { effective } = useTheme();
  if (effective !== 'haunted') return null;
  const ghost = mapTrade(trade);
  if (!ghost) return null;
  return (
    <div className="mb-2.5">
      <span
        data-ghost
        data-ghost-label=""
        className="inline-flex items-center gap-1.5 rounded-full border border-haunted-border bg-haunted-field px-2.5 py-[5px] text-[13px] font-semibold text-haunted-text"
      >
        <ArtBoundary>
          <GhostIcon />
        </ArtBoundary>
        {ghost.label}
      </span>
    </div>
  );
}
