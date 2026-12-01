import type { UrgencyLevel } from "@/types/inspection";
import { urgencyLabel } from "@/lib/utils/urgencyLabel";

export interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
}

/**
 * Tailwind classes per urgency level: background, text, border.
 * Normal theme uses light tints with dark text (WCAG AA contrast);
 * Haunted theme (`.theme-haunted` on root) uses dark tints with light text.
 * Colours come from the `badge-*` tokens in tailwind.config.ts (Requirement 7.4).
 */
const URGENCY_CLASSES: Record<UrgencyLevel, string> = {
  emergency:
    "bg-badge-emergency-bg text-badge-emergency-text border-badge-emergency-bg",
  urgent:
    "bg-badge-urgent-bg text-badge-urgent-text border-badge-urgent-text haunted:bg-haunted-field haunted:text-haunted-text haunted:border-haunted-accent",
  soon:
    "bg-badge-soon-bg text-badge-soon-text border-badge-soon-text haunted:bg-haunted-field haunted:text-haunted-text haunted:border-haunted-soon",
  monitor:
    "bg-badge-monitor-bg text-badge-monitor-text border-badge-monitor-text haunted:bg-haunted-field haunted:text-haunted-text haunted:border-haunted-ok",
};

/** Decorative symbol per level; hidden from assistive tech so the text label carries meaning. */
const URGENCY_ICON: Record<UrgencyLevel, string> = {
  emergency: "!",
  urgent: "▲",
  soon: "●",
  monitor: "✓",
};

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  return (
    <span
      data-urgency={urgency}
      role={urgency === "emergency" ? "status" : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${URGENCY_CLASSES[urgency]}`}
    >
      <span aria-hidden="true">{URGENCY_ICON[urgency]}</span>
      {urgencyLabel(urgency)}
    </span>
  );
}
