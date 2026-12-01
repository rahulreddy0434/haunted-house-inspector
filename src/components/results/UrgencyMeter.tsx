import { URGENCY_METER_STEPS, currentMeterIndex } from "@/lib/jobs/urgencyMeter";
import { URGENCY_METER_COLORS } from "@/components/ui/styles";
import type { UrgencyLevel } from "@/types/inspection";
import { UrgencyBadge } from "./UrgencyBadge";

export interface UrgencyMeterProps {
  /** Monitor, Soon or Urgent. The meter is never mounted for an emergency. */
  urgency: Exclude<UrgencyLevel, "emergency">;
}

const STEP_LABEL: Record<UrgencyLevel, string> = {
  monitor: "Monitor",
  soon: "Soon",
  urgent: "Urgent",
  emergency: "Emergency",
};

const STEP_MARK: Record<UrgencyLevel, string> = {
  monitor: "✓",
  soon: "●",
  urgent: "▲",
  emergency: "!",
};

/**
 * Four-step urgency meter. The current step shows the Urgency_Badge (mark, colour and
 * text). Every other step shows a mark and its text label, so colour is never the only signal.
 */
export function UrgencyMeter({ urgency }: UrgencyMeterProps) {
  const current = currentMeterIndex(urgency);
  return (
    <ol aria-label="Urgency" className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
      {URGENCY_METER_STEPS.map((step, index) =>
        index === current ? (
          <li key={step} aria-current="step" data-meter-step={step} data-current="true">
            <UrgencyBadge urgency={step} />
          </li>
        ) : (
          <li
            key={step}
            data-meter-step={step}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${URGENCY_METER_COLORS[step]}`}
          >
            <span aria-hidden="true">{STEP_MARK[step]}</span>
            {STEP_LABEL[step]}
          </li>
        ),
      )}
    </ol>
  );
}
