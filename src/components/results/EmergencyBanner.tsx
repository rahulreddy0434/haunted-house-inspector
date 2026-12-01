import type { UrgencyLevel } from "@/types/inspection";
import { EMERGENCY_MESSAGE } from "@/lib/emergency/messages";

export { EMERGENCY_MESSAGE };

export interface EmergencyBannerProps {
  urgency: UrgencyLevel;
}

/** Shown only for emergencies. Message is fixed by safety rules; no other advice here. */
export function EmergencyBanner({ urgency }: EmergencyBannerProps) {
  if (urgency !== "emergency") return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-3.5 rounded-2xl bg-normal-emergency p-5 text-white"
    >
      <svg
        aria-hidden="true"
        width="30"
        height="30"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-0.5 shrink-0"
      >
        <path d="M12 3l10 18H2L12 3z" />
        <path d="M12 10v5" />
        <path d="M12 18h.01" />
      </svg>
      <p className="text-[19px] font-semibold leading-7">{EMERGENCY_MESSAGE}</p>
    </div>
  );
}
