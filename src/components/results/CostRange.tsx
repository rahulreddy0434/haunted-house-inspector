import { Card } from "@/components/ui/Card";
import { CARD_14, MUTED_TEXT } from "@/components/ui/styles";
import type { UrgencyLevel } from "@/types/inspection";
import { formatCurrency } from "@/lib/utils/formatCurrency";

export interface CostRangeProps {
  costRangeLow: number;
  costRangeHigh: number;
  urgency: UrgencyLevel;
}

/**
 * Rough cost estimate in CAD. Hidden entirely for emergencies (no cost, no label).
 * The "rough range, not a quote" label is always rendered beneath the amount.
 */
export function CostRange({ costRangeLow, costRangeHigh, urgency }: CostRangeProps) {
  if (urgency === "emergency") {
    return null;
  }

  const amount =
    costRangeLow === costRangeHigh
      ? formatCurrency(costRangeLow)
      : `${formatCurrency(costRangeLow)} – ${formatCurrency(costRangeHigh)}`;

  return (
    <Card as="section" tone="bare" aria-label="Likely cost" className={`${CARD_14} flex flex-col gap-1`}>
      <h2 className={`text-[13px] font-semibold ${MUTED_TEXT}`}>Likely cost</h2>
      <p className="text-[28px] font-bold tracking-[-0.5px]" data-testid="cost-amount">
        {amount}
      </p>
      <p className={`text-sm font-medium ${MUTED_TEXT}`} data-testid="cost-label">
        rough range, not a quote
      </p>
    </Card>
  );
}
