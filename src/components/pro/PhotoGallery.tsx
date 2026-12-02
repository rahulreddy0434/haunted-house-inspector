'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { PhotoViewer } from '@/components/pro/PhotoViewer';
import { Card } from '@/components/ui/Card';
import { MUTED_TEXT } from '@/components/ui/styles';

export interface PhotoGalleryProps {
  /** Pre-signed GET URLs. */
  photos: string[];
}

export const PHOTO_EXPIRY_NOTE = 'Photo links expire after 15 minutes. Refresh the page to see them again.';

/** 14 px card with 18 px padding, as in the Pro job mockup. Card tone="bare" supplies the Cobweb shell. */
const SECTION =
  'flex flex-col gap-3 rounded-card border border-normal-card-border bg-normal-card p-[18px] text-normal-text haunted:border-haunted-border haunted:bg-haunted-surface haunted:text-haunted-text';
const TITLE = 'text-base font-semibold text-normal-text haunted:text-haunted-text';
const THUMB =
  'block h-28 w-full overflow-hidden rounded-[10px] bg-normal-table-head hover:ring-2 hover:ring-normal-accent active:ring-2 active:ring-normal-accent-hover haunted:hover:ring-haunted-accent haunted:active:ring-haunted-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-normal-accent focus-visible:ring-offset-2 haunted:bg-haunted-field haunted:focus-visible:ring-haunted-accent haunted:focus-visible:ring-offset-haunted-bg';

/** Plain <img> on purpose: the URLs expire after 15 minutes and must not go through the image optimiser. */
export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const headingId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  /** The thumbnail that opened the viewer; focus goes back to it on close. */
  const openerRef = useRef(0);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (openIndex !== null) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      thumbRefs.current[openerRef.current]?.focus();
    }
  }, [openIndex]);

  if (photos.length === 0) return null;

  return (
    <Card as="section" tone="bare" aria-labelledby={headingId} className={SECTION}>
      <h2 id={headingId} className={TITLE}>{`Photos (${photos.length})`}</h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {photos.map((url, i) => (
          <li key={i} className="min-w-0">
            <button
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                openerRef.current = i;
                setOpenIndex(i);
              }}
              className={THUMB}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`Photo ${i + 1} of ${photos.length} from the homeowner`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <p className={`text-xs ${MUTED_TEXT}`}>{PHOTO_EXPIRY_NOTE}</p>
      {openIndex !== null ? (
        <PhotoViewer photos={photos} index={openIndex} onIndexChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
      ) : null}
    </Card>
  );
}
