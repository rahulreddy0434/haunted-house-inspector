import { FILTER_CHIP_IDS, type FilterChipId } from '@/lib/theme/tokens';
import type { JobStatus, ProJobListItem } from '@/types/job';

export interface FilterChip {
  id: FilterChipId;
  /** Chip name without the count, for example "Waiting for reply". */
  label: string;
  count: number;
  /** True for the jobs this chip shows when selected. */
  predicate: (job: ProJobListItem) => boolean;
}

const CHIP_LABELS: Record<FilterChipId, string> = {
  all: 'All',
  new: 'New',
  waiting: 'Waiting for reply',
  accepted: 'Accepted',
  booked: 'Booked',
  emergency: 'Emergency',
};

/** Job status each non-All chip shows. Declined has no chip and shows only under All. */
const CHIP_STATUS: Record<Exclude<FilterChipId, 'all'>, JobStatus> = {
  new: 'new',
  waiting: 'info_requested',
  accepted: 'accepted',
  booked: 'booked',
  emergency: 'emergency',
};

/** The predicate for one chip. */
export function chipPredicate(id: FilterChipId): (job: ProJobListItem) => boolean {
  if (id === 'all') return () => true;
  const status = CHIP_STATUS[id];
  return (job) => job.status === status;
}

/** Text shown on a chip, for example "New (3)". */
export function chipText(chip: Pick<FilterChip, 'label' | 'count'>): string {
  return `${chip.label} (${chip.count})`;
}

/** The six chips in display order, each count taken from its own predicate over `jobs`. */
export function buildFilterChips(jobs: readonly ProJobListItem[]): FilterChip[] {
  return FILTER_CHIP_IDS.map((id) => {
    const predicate = chipPredicate(id);
    return { id, label: CHIP_LABELS[id], count: jobs.filter(predicate).length, predicate };
  });
}
