import { CopyBriefButton } from '@/components/results/CopyBriefButton';
import { Card } from '@/components/ui/Card';
import { TradeText } from '@/components/ui/haunted/TradeText';
import { MUTED_TEXT } from '@/components/ui/styles';
import { formatConfidence } from '@/lib/utils/formatConfidence';
import type { ProJobDetailActive } from '@/types/job';

/** 14 px card with 18 px padding, as in the Pro job mockup. Card tone="bare" supplies the Cobweb shell. */
const SECTION =
  'flex flex-col gap-2.5 rounded-card border border-normal-card-border bg-normal-card p-[18px] text-normal-text haunted:border-haunted-border haunted:bg-haunted-surface haunted:text-haunted-text';
const TITLE = 'text-base font-semibold text-normal-text haunted:text-haunted-text';
const LABEL = `text-xs font-semibold ${MUTED_TEXT}`;
const NOT_ANSWERED = 'Not answered';

function answerText(value: string): string {
  return value.trim() === '' ? NOT_ANSWERED : value;
}

/** Job brief, with the follow-up questions a tradesperson may want to ask. Never renders DIY steps. */
export function BriefSection({
  job,
}: {
  job: Pick<ProJobDetailActive, 'jobBrief' | 'followUpQuestions'>;
}) {
  return (
    <Card as="section" tone="bare" aria-labelledby="pro-brief-heading" className={SECTION}>
      <h2 id="pro-brief-heading" className={TITLE}>
        Job brief
      </h2>
      <p className="whitespace-pre-wrap break-words text-sm leading-[22px]">{job.jobBrief}</p>
      <CopyBriefButton jobBrief={job.jobBrief} />
      {job.followUpQuestions.length > 0 ? (
        <>
          <h3 className={`mt-1.5 text-[13px] font-semibold ${MUTED_TEXT}`}>
            Questions you may want to ask
          </h3>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-[21px]">
            {job.followUpQuestions.map((q, i) => (
              <li key={i} className="whitespace-pre-wrap break-words">
                {q}
              </li>
            ))}
          </ol>
        </>
      ) : null}
    </Card>
  );
}

export function AnswersSection({ job }: { job: Pick<ProJobDetailActive, 'answers'> }) {
  const rows: Array<[string, string]> = [
    ['Where in the home', job.answers.location],
    ['How long', job.answers.duration],
    ['Anything else', job.answers.recentChanges],
  ];
  return (
    <Card as="section" tone="bare" aria-labelledby="pro-answers-heading" className={`${SECTION} gap-3`}>
      <h2 id="pro-answers-heading" className={TITLE}>
        Homeowner&apos;s answers
      </h2>
      <dl className="grid grid-cols-1 gap-2.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className={LABEL}>{label}</dt>
            <dd className="whitespace-pre-wrap break-words text-sm">{answerText(value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function TradeSection({ job }: { job: Pick<ProJobDetailActive, 'trade'> }) {
  return (
    <Card as="section" tone="bare" aria-label="Trade" className={`${SECTION} gap-0.5`}>
      <h2 className={LABEL}>Trade</h2>
      <p className="break-words text-base font-bold">
        <TradeText trade={job.trade} />
      </p>
    </Card>
  );
}

export function ConfidenceSection({ job }: { job: Pick<ProJobDetailActive, 'confidence'> }) {
  return (
    <Card as="section" tone="bare" aria-label="AI confidence" className={`${SECTION} gap-0.5`}>
      <h2 className={LABEL}>AI confidence in this diagnosis</h2>
      <p className="text-base font-bold">{formatConfidence(job.confidence)}</p>
    </Card>
  );
}
