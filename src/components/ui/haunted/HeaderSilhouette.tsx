'use client';

import { useTheme } from '@/components/ThemeProvider';
import { ArtBoundary } from '@/components/ui/haunted/ArtBoundary';

export interface HeaderSilhouetteProps {
  /** True on the Home_Page: the band is 170 px high there, 112 px high elsewhere (Phone_Layout). */
  home?: boolean;
}

const SVG_CLASS =
  'pointer-events-none absolute inset-0 -z-10 h-full w-full text-haunted-bg';

/** Moon, stars, trees and a lit house for the 170 px Home_Page band (390 x 170 view box). */
function HomeBand() {
  return (
    <svg
      data-haunted-art="header-silhouette"
      data-band="home"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 390 170"
      preserveAspectRatio="xMidYMax meet"
      className={SVG_CLASS}
    >
      <g className="text-haunted-text" fill="currentColor">
        <circle cx="246" cy="44" r="1.2" />
        <circle cx="268" cy="72" r="1" />
        <circle cx="360" cy="100" r="1.2" />
        <circle cx="226" cy="22" r="1.2" />
      </g>
      {/* crescent moon, kept below the switch so it never sits behind the switch label */}
      <circle cx="334" cy="116" r="22" fill="currentColor" className="text-haunted-text" />
      <circle cx="344" cy="110" r="20" fill="currentColor" className="text-haunted-field" />
      {/* ground, house, tree, bat (all silhouette) */}
      <path d="M0 170 L0 150 Q60 138 120 148 Q200 160 260 146 Q330 132 390 146 L390 170 Z" fill="currentColor" />
      <path d="M150 150 L150 104 L172 104 L172 86 L184 86 L184 104 L196 104 L196 92 L222 70 L248 92 L248 150 Z" fill="currentColor" />
      <path d="M196 92 L222 70 L248 92" fill="none" stroke="currentColor" strokeWidth="3" />
      <path
        d="M70 152 L72 110 M72 124 L56 108 M72 118 L88 100 M72 132 L60 126"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M262 100 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* windows and door */}
      <g className="hhi-flicker text-haunted-accent" fill="currentColor">
        <rect x="208" y="104" width="9" height="12" />
        <rect x="158" y="114" width="8" height="10" />
      </g>
      <rect x="227" y="104" width="9" height="12" fill="currentColor" className="text-haunted-surface" />
      <path d="M218 150 L218 130 Q222 124 226 130 L226 150 Z" fill="currentColor" className="text-haunted-surface" />
    </svg>
  );
}

/** Smaller band for every other page (390 x 112 view box). */
function PageBand() {
  return (
    <svg
      data-haunted-art="header-silhouette"
      data-band="page"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 390 112"
      preserveAspectRatio="xMidYMax meet"
      className={SVG_CLASS}
    >
      <g className="text-haunted-text" fill="currentColor">
        <circle cx="250" cy="30" r="1.2" />
        <circle cx="180" cy="16" r="1.1" />
        <circle cx="352" cy="62" r="1.2" />
      </g>
      <circle cx="334" cy="86" r="14" fill="currentColor" className="text-haunted-text" />
      <circle cx="340" cy="82" r="13" fill="currentColor" className="text-haunted-field" />
      <path d="M0 112 L0 98 Q80 88 160 96 Q240 104 300 92 Q350 84 390 92 L390 112 Z" fill="currentColor" />
      <path d="M232 100 L232 70 L246 70 L246 60 L254 60 L254 70 L262 70 L262 62 L280 46 L298 62 L298 100 Z" fill="currentColor" />
      <path
        d="M60 100 L61 84 M61 92 L52 82 M61 90 L70 80"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className="hhi-flicker text-haunted-accent" fill="currentColor">
        <rect x="270" y="72" width="7" height="9" />
      </g>
      <rect x="284" y="72" width="7" height="9" fill="currentColor" className="text-haunted-surface" />
    </svg>
  );
}

/**
 * Header band: moon, house and trees behind the title and switch.
 * Decorative only (aria-hidden), no pointer events, drawn behind the header content.
 * Renders nothing unless the effective theme is Haunted, so an Emergency_Page has none.
 */
export function HeaderSilhouette({ home = false }: HeaderSilhouetteProps) {
  const { effective } = useTheme();
  if (effective !== 'haunted') return null;
  return <ArtBoundary>{home ? <HomeBand /> : <PageBand />}</ArtBoundary>;
}
