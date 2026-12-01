import type { JobStatus } from '@/types/job';

export const TRACKER_STEPS = ['Result', 'Tradesperson reviewing', 'Pick a time', 'Booked'] as const;

export interface TrackerStepState {
  label: (typeof TRACKER_STEPS)[number];
  state: 'done' | 'current' | 'upcoming';
}

export type TrackerView =
  | { kind: 'steps'; steps: readonly TrackerStepState[]; currentIndex: number }
  | { kind: 'end'; reason?: string };

function stepsAt(currentIndex: number): TrackerView {
  return {
    kind: 'steps',
    currentIndex,
    steps: TRACKER_STEPS.map((label, i) => ({
      label,
      state: i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'upcoming',
    })),
  };
}

/** Pure mapping from a non-emergency job status to the homeowner's tracker view. */
export function trackerViewFromStatus(
  status: Exclude<JobStatus, 'emergency'>,
  declineReason?: string,
): TrackerView {
  switch (status) {
    case 'new':
    case 'info_requested':
      return stepsAt(1);
    case 'accepted':
      return stepsAt(2);
    case 'booked':
      return stepsAt(3);
    case 'declined':
      return declineReason ? { kind: 'end', reason: declineReason } : { kind: 'end' };
  }
}
