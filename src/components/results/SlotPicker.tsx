'use client';

import { useId, useMemo, useState } from 'react';
import { ERROR_TEXT, PRIMARY_BUTTON } from '@/components/ui/styles';
import { formatSlotParts } from '@/lib/utils/formatSlot';

export interface SlotPickerProps {
  /** UTC ISO timestamps offered by the tradesperson. Sorted ascending for display. */
  slots: readonly string[];
  /** True while a booking request is running. Disables the confirm button. */
  booking: boolean;
  /** Called with the selected slot when the user confirms. */
  onConfirm: (slot: string) => void;
  /** Optional error message from the last booking attempt. */
  error?: string | null;
}

const RADIO =
  'h-5 w-5 shrink-0 accent-normal-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:accent-haunted-accent haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg';

const CARD_BASE =
  'flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl bg-normal-card px-3.5 py-2.5 text-normal-text hover:bg-normal-page active:bg-normal-table-head haunted:bg-haunted-field haunted:text-haunted-text haunted:hover:bg-haunted-surface haunted:active:bg-haunted-surface';
const CARD_OFF = 'border border-normal-muted haunted:border-haunted-border';
const CARD_ON = 'border-2 border-normal-accent haunted:border-haunted-accent';

const CONFIRM =
  'h-[52px] w-full rounded-xl text-base font-semibold disabled:cursor-not-allowed disabled:opacity-[.45]';

export function SlotPicker({ slots, booking, onConfirm, error }: SlotPickerProps) {
  const name = useId();
  const [picked, setPicked] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...slots].sort((a, b) => Date.parse(a) - Date.parse(b)),
    [slots],
  );

  // Derived: a selection that is no longer offered counts as cleared.
  const selected = picked !== null && sorted.includes(picked) ? picked : null;

  return (
    <div className="flex flex-col gap-3.5">
      <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
        <legend className="mb-2.5 p-0 text-sm font-semibold text-normal-text haunted:text-haunted-text">
          Offered start times
        </legend>
        {sorted.map((slot) => {
          const id = `${name}-${slot}`;
          const on = selected === slot;
          const { day, time } = formatSlotParts(slot);
          return (
            <label key={slot} htmlFor={id} className={`${CARD_BASE} ${on ? CARD_ON : CARD_OFF}`}>
              <input
                type="radio"
                id={id}
                name={name}
                value={slot}
                checked={on}
                onChange={() => setPicked(slot)}
                className={RADIO}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{day}</span>
                <time dateTime={slot} className="text-sm text-normal-text haunted:text-haunted-text">
                  {time}
                </time>
              </span>
              {on ? (
                <svg
                  aria-hidden="true"
                  data-selected-mark=""
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-normal-accent haunted:text-haunted-accent"
                >
                  <path d="M5 12l5 5L20 7" />
                </svg>
              ) : null}
            </label>
          );
        })}
      </fieldset>
      {error ? (
        <p role="alert" className={`text-sm ${ERROR_TEXT}`}>
          {error}
        </p>
      ) : null}
      <button
        type="button"
        disabled={selected === null || booking}
        onClick={() => {
          if (selected !== null) onConfirm(selected);
        }}
        className={`${PRIMARY_BUTTON} ${CONFIRM}`}
      >
        Confirm this time
      </button>
    </div>
  );
}
