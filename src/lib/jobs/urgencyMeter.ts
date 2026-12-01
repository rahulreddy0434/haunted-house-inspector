import type { UrgencyLevel } from '@/types/inspection';

/** The four Urgency_Meter steps, in order (Requirement 7.1). */
export const URGENCY_METER_STEPS = ['monitor', 'soon', 'urgent', 'emergency'] as const satisfies readonly UrgencyLevel[];

/** Index of the current step in `URGENCY_METER_STEPS` for a non-emergency urgency. */
export function currentMeterIndex(urgency: Exclude<UrgencyLevel, 'emergency'>): number {
  return URGENCY_METER_STEPS.indexOf(urgency);
}
