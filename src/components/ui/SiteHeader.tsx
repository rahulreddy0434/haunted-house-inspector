'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProChrome } from '@/components/pro/ProChromeContext';
import { ThemeToggle } from '@/components/ThemeToggle';
import { HeaderLogo } from '@/components/ui/HeaderLogo';
import { HeaderSilhouette } from '@/components/ui/haunted/HeaderSilhouette';
import { SECONDARY_BUTTON } from '@/components/ui/styles';

export const MAIN_CONTENT_ID = 'main-content';

export interface SiteHeaderProps {
  /** Shows the "PRO" tag and keeps the header content in a centred 1120 px column. */
  tag?: 'PRO';
  /** When set, shows a "Log out" button that calls it. */
  onLogout?: () => void;
}

const SKIP_LINK =
  'sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-normal-card focus:px-4 focus:py-2 focus:text-normal-text focus:shadow haunted:focus:bg-haunted-surface haunted:focus:text-haunted-text focus:hover:text-normal-accent-hover focus:active:text-normal-accent-hover haunted:focus:hover:text-haunted-accent-hover haunted:focus:active:text-haunted-accent-hover focus-visible:ring-2 focus-visible:ring-normal-accent haunted:focus-visible:ring-haunted-accent';

export function SiteHeader(props: SiteHeaderProps) {
  const { chrome } = useProChrome();
  const isHome = usePathname() === '/';
  const tag = props.tag ?? chrome?.tag;
  const onLogout = props.onLogout ?? chrome?.onLogout;
  const inner = tag
    ? 'mx-auto flex w-full max-w-[1120px] flex-wrap items-center haunted:flex-nowrap haunted:items-start justify-between gap-3 px-6 py-3'
    : 'flex flex-wrap items-center haunted:items-start justify-between gap-3 px-5 py-3.5';

  return (
    <header className={`relative isolate overflow-hidden border-b border-normal-card-border bg-normal-card haunted:border-haunted-border haunted:bg-haunted-field ${isHome ? 'haunted:min-h-[170px]' : 'haunted:min-h-[112px]'}`}>
      <HeaderSilhouette home={isHome} />
      <a href={`#${MAIN_CONTENT_ID}`} className={SKIP_LINK}>
        Skip to main content
      </a>
      <div className={inner}>
        <div className={tag ? 'flex min-w-0 items-center gap-2.5 text-normal-accent haunted:text-haunted-accent' : 'flex items-center gap-2.5 text-normal-accent haunted:text-haunted-accent'}>
          <HeaderLogo />
          <Link
            href="/"
            className={`text-[17px] font-bold tracking-tight text-normal-accent hover:text-normal-accent-hover active:text-normal-accent-hover haunted:hover:text-haunted-accent-hover haunted:active:text-haunted-accent-hover haunted:max-w-[200px] haunted:font-display haunted:font-normal haunted:tracking-wide haunted:text-haunted-accent ${isHome ? 'haunted:text-[26px] haunted:leading-[30px]' : tag ? 'haunted:text-xl haunted:leading-6 sm:haunted:text-2xl sm:haunted:leading-[30px]' : 'haunted:text-2xl haunted:leading-[30px]'}`}
          >
            Haunted House Inspector
          </Link>
          {tag ? (
            <span className="rounded-md bg-normal-text px-2 py-[3px] text-xs font-bold tracking-wide text-normal-card haunted:bg-haunted-accent haunted:text-haunted-on-accent">
              {tag}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle />
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className={`min-h-11 rounded-lg px-4 text-sm font-semibold ${SECONDARY_BUTTON}`}
            >
              Log out
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
