'use client';

import { useMemo, useState } from 'react';
import type { ProJobListItem } from '@/types/job';
import { JobListItem } from '@/components/pro/JobListItem';
import { JobTable } from '@/components/pro/JobTable';
import { buildFilterChips, chipPredicate, chipText } from '@/components/pro/filterChips';
import { StateText } from '@/components/ui/haunted/StateText';
import {
  ACCENT_TEXT,
  BODY,
  ERROR_TEXT,
  FILTER_CHIP_COLORS,
  MUTED_TEXT,
  PAGE_TITLE,
} from '@/components/ui/styles';
import type { FilterChipId } from '@/lib/theme/tokens';

export interface JobListProps {
  jobs: ProJobListItem[];
  /** First load in progress: shows "Loading jobs…". */
  loading?: boolean;
  /** Message shown with role="alert" above the kept list; null for none. */
  error: string | null;
  /** A request is in flight; disables Refresh. */
  refreshing: boolean;
  /** Called only when the user presses Refresh. */
  onRefresh: () => void;
}

const REFRESH_BUTTON = `flex min-h-11 items-center gap-2 rounded-[10px] border border-normal-accent bg-normal-card px-4 text-sm font-semibold hover:bg-normal-page active:bg-normal-table-head focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:border-haunted-accent haunted:bg-haunted-field haunted:hover:bg-haunted-surface haunted:active:bg-haunted-surface haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg disabled:cursor-not-allowed disabled:opacity-60 ${ACCENT_TEXT}`;
const CHIP = 'flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold';
const NOTE = `text-[13px] ${MUTED_TEXT}`;

export function JobList({ jobs, loading = false, error, refreshing, onRefresh }: JobListProps) {
  const [selected, setSelected] = useState<FilterChipId>('all');
  const chips = useMemo(() => buildFilterChips(jobs), [jobs]);
  const shown = useMemo(() => jobs.filter(chipPredicate(selected)), [jobs, selected]);

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className={`${PAGE_TITLE} break-words text-[28px] tracking-[-0.4px]`}>Jobs</h1>
          <p className={`text-sm ${MUTED_TEXT}`}>The newest 50 jobs from the last 30 days.</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || refreshing}
          className={REFRESH_BUTTON}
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
            <path d="M20 11a8 8 0 1 0-2.3 5.7" />
            <path d="M20 4v7h-7" />
          </svg>
          Refresh
        </button>
      </div>
      {error ? (
        <p role="alert" className={`${ERROR_TEXT} whitespace-pre-wrap break-words`}>
          {error}
        </p>
      ) : null}
      {loading ? (
        <StateText
          plain="Loading jobs…"
          hauntedKey="jobsLoading"
          role="status"
          className={BODY}
        />
      ) : jobs.length === 0 ? (
        <StateText plain="No jobs yet." hauntedKey="noJobs" className={BODY} />
      ) : (
        <>
          <div role="group" aria-label="Filter jobs" className="flex flex-wrap gap-2">
            {chips.map((chip) => {
              const isSelected = chip.id === selected;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelected(chip.id)}
                  className={`${CHIP} ${FILTER_CHIP_COLORS[isSelected ? 'selected' : 'unselected']}`}
                >
                  {isSelected ? <span aria-hidden="true">✓</span> : null}
                  {chipText(chip)}
                </button>
              );
            })}
          </div>
          {shown.length === 0 ? (
            <p className={BODY}>No jobs match this filter.</p>
          ) : (
            <>
              <JobTable jobs={shown} />
              <ul className="flex flex-col gap-3 lg:hidden" data-testid="jobs-cards">
                {shown.map((job) => (
                  <JobListItem key={job.id} job={job} />
                ))}
              </ul>
            </>
          )}
          <p className={NOTE}>
            Emergency jobs show no trade and no actions. The homeowner was told to call 911.
          </p>
        </>
      )}
    </section>
  );
}
