import { TradeText } from "@/components/ui/haunted/TradeText";
import { MUTED_TEXT } from "@/components/ui/styles";
import { formatConfidence } from "@/lib/utils/formatConfidence";

export interface TradeConfidenceCardProps {
  trade: string;
  /** 0 to 1. */
  confidence: number;
}

const CELL =
  "flex flex-col gap-1 rounded-xl border border-normal-card-border bg-normal-card p-3 text-normal-text haunted:border-haunted-border haunted:bg-haunted-surface haunted:text-haunted-text";
const LABEL = `text-xs font-medium ${MUTED_TEXT}`;
const VALUE = "text-base font-bold";
const TRACK = "mt-1 h-2 w-full overflow-hidden rounded-full bg-normal-table-head haunted:bg-haunted-field";
const FILL = "h-full rounded-full bg-normal-accent haunted:bg-haunted-accent";

function clampPercent(confidence: number): number {
  if (!Number.isFinite(confidence)) return 0;
  return Math.min(100, Math.max(0, Math.round(confidence * 100)));
}

/** "Who to call" and "AI confidence in this diagnosis", two values side by side. */
export function TradeConfidenceCard({ trade, confidence }: TradeConfidenceCardProps) {
  const percent = clampPercent(confidence);
  return (
    <section aria-label="Trade and confidence" className="grid grid-cols-2 gap-2.5">
      <div className={CELL}>
        <span className={LABEL}>Who to call</span>
        <p className={VALUE}>
          <TradeText trade={trade} />
        </p>
      </div>
      <div className={CELL}>
        <span className={LABEL}>AI confidence in this diagnosis</span>
        <span className={VALUE}>{formatConfidence(confidence)}</span>
        <div aria-hidden="true" className={TRACK}>
          <div data-testid="confidence-fill" className={FILL} style={{ width: `${percent}%` }} />
        </div>
      </div>
    </section>
  );
}
