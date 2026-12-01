import { Card } from "@/components/ui/Card";
import { CARD_14 } from "@/components/ui/styles";

export interface ListCardProps {
  id: string;
  heading: string;
  items: readonly string[];
  ordered?: boolean;
}

const LIST = "flex flex-col gap-1.5 pl-5 text-sm leading-[21px]";

/** A titled card with a short list. Used for the questions and the safe things. */
export function ListCard({ id, heading, items, ordered = false }: ListCardProps) {
  const List = ordered ? "ol" : "ul";
  return (
    <Card as="section" tone="bare" aria-labelledby={id} className={`${CARD_14} flex flex-col gap-2.5`}>
      <h2 id={id} className="text-base font-semibold">
        {heading}
      </h2>
      <List className={`${LIST} ${ordered ? "list-decimal" : "list-disc"}`}>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </List>
    </Card>
  );
}
