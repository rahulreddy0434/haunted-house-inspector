// @vitest-environment jsdom
// Feature: screens-polish, task 9.4. Theme parity and Haunted checks.
// Validates: Requirements 11.1, 11.2, 11.5, 11.8, 11.9, 15.10, 15.11
// Each page is rendered in Normal and in Haunted. The ordered data-section ids and the text
// (apart from Haunted-only art, the ghost tag and the Haunted state lines) must be equal.

import type { ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import type { UseInspectionReturn } from '@/hooks/useInspection';
import { ThemeProvider } from '@/components/ThemeProvider';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { JobDetail } from '@/components/pro/JobDetail';
import { GuidedIntake } from '@/components/intake/GuidedIntake';
import Home from '@/app/page';
import { resetProSession } from '@/hooks/proSession';
import { HAUNTED_COPY } from '@/lib/haunted/hauntedCopy';
import { mapTrade } from '@/lib/haunted/tradeMapper';
import { EMERGENCY_MESSAGE, PRO_EMERGENCY_NOTE } from '@/lib/emergency/messages';
import { HAUNTED_CLASS, THEME_STORAGE_KEY } from '@/lib/theme';
import { proJobDetailSchema } from '@/lib/validation/jobSchema';
import { emergencyResult, normalResult } from '@/test/inspectionFixtures';

const nav = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => nav.pathname,
}));

const hook = vi.hoisted(() => ({ value: null as unknown as UseInspectionReturn }));
vi.mock('@/hooks/useInspection', () => ({ useInspection: () => hook.value }));
vi.mock('@/hooks/useStatusPolling', () => ({
  useStatusPolling: () => ({ view: null, gone: false, applyView: () => {} }),
}));
vi.mock('@/components/ui/chat/ChatPanel', () => ({
  ChatPanel: () => <div data-testid="chat-panel-mock" />,
}));

import { ResultsView } from '@/components/results/ResultsView';

type ThemeName = 'normal' | 'haunted';

function setTheme(theme: ThemeName): void {
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.documentElement.classList.toggle(HAUNTED_CLASS, theme === 'haunted');
}

function setHook(v: Partial<UseInspectionReturn>): void {
  hook.value = { result: null, loading: false, error: null, notFound: false, markEmergency: () => {}, ...v };
}

const HAUNTED_LINES = Object.values(HAUNTED_COPY);
const GHOST_NAMES = ['Poltergeist', 'Wraith', 'Banshee', 'Ghoul', 'Restless spirit'];

/** Ordered data-section ids. */
function sectionIds(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll('[data-section]')).map((n) => n.getAttribute('data-section') ?? '');
}

/** Text with the Haunted-only parts removed: the ghost tag, aria-hidden art and the Haunted state lines. */
function plainText(root: HTMLElement): string {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[data-ghost], [aria-hidden="true"], [data-haunted-art]').forEach((n) => n.remove());
  let text = clone.textContent ?? '';
  for (const line of HAUNTED_LINES) text = text.split(line).join('');
  return text.replace(/\s+/g, ' ').trim();
}

interface Snapshot {
  ids: string[];
  text: string;
  root: HTMLElement;
}

async function renderIn(
  theme: ThemeName,
  ui: ReactElement,
  ready?: (root: HTMLElement) => void,
): Promise<Snapshot> {
  setTheme(theme);
  const holder = document.createElement('div');
  document.body.appendChild(holder);
  render(<ThemeProvider>{ui}</ThemeProvider>, { container: holder });
  if (ready) await waitFor(() => ready(holder));
  return { ids: sectionIds(holder), text: plainText(holder), root: holder };
}

async function compareThemes(
  ui: () => ReactElement,
  ready?: (root: HTMLElement) => void,
): Promise<{ normal: Snapshot; haunted: Snapshot; hauntedRoot: HTMLElement }> {
  const normal = await renderIn('normal', ui(), ready);
  const normalSnap = { ...normal };
  cleanup();
  document.body.innerHTML = '';
  const haunted = await renderIn('haunted', ui(), ready);
  return { normal: normalSnap, haunted, hauntedRoot: haunted.root };
}

beforeEach(() => {
  nav.pathname = '/';
  sessionStorage.clear();
  resetProSession();
  URL.createObjectURL = vi.fn(() => 'blob:test');
  URL.revokeObjectURL = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  window.localStorage.clear();
  document.documentElement.classList.remove(HAUNTED_CLASS);
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------------------
// Pro fixtures (shapes follow JobDetail.test.tsx)
// ---------------------------------------------------------------------------

const PRO_ID = 'job-123';

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function activeJob(): Record<string, unknown> {
  const job = {
    id: PRO_ID,
    createdAt: '2030-01-01T10:00:00.000Z',
    status: 'new',
    urgency: 'soon',
    likelyIssue: 'Dripping pipe under the sink',
    trade: 'Plumber',
    confidence: 0.7,
    costRangeLow: 100,
    costRangeHigh: 300,
    jobBrief: 'A pipe under the kitchen sink is dripping.',
    followUpQuestions: ['Is the drip constant?', 'Is the cupboard floor wet?'],
    answers: { location: 'Kitchen', duration: 'Two days', recentChanges: 'None' },
    infoRequests: [],
    replies: [],
    photos: ['https://example.test/photo-1.jpg'],
  };
  expect(proJobDetailSchema.safeParse(job).success).toBe(true);
  return job;
}

function emergencyJob(): Record<string, unknown> {
  const job = {
    id: PRO_ID,
    createdAt: '2030-01-01T10:00:00.000Z',
    status: 'emergency',
    urgency: 'emergency',
    likelyIssue: 'Possible gas leak',
    answers: { location: 'Kitchen', duration: '', recentChanges: 'Smelled gas' },
    emergencyNote: 'Emergency: the homeowner was told to leave and call 911.',
  };
  expect(proJobDetailSchema.safeParse(job).success).toBe(true);
  return job;
}

function serveJob(job: Record<string, unknown>): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string) => {
      const url = String(input);
      if (url === `/api/pro/jobs/${PRO_ID}`) return json(200, job);
      return json(500, {});
    }),
  );
}

function expectHauntedFree(root: HTMLElement): void {
  expect(root.querySelector('[data-haunted-art]')).toBeNull();
  expect(root.querySelector('[data-ghost]')).toBeNull();
  const text = root.textContent ?? '';
  for (const line of HAUNTED_LINES) expect(text).not.toContain(line);
  for (const name of GHOST_NAMES) expect(text).not.toContain(name);
  expect(document.documentElement.classList.contains(HAUNTED_CLASS)).toBe(false);
}

// ---------------------------------------------------------------------------
// Section order and text parity
// ---------------------------------------------------------------------------

describe('Theme parity: same section order and text (Requirements 11.1, 11.5, 15.10)', () => {
  it('Home_Page (page and GuidedIntake)', async () => {
    const page = await compareThemes(() => <Home />);
    expect(page.normal.ids).toContain('current-step');
    expect(page.haunted.ids).toEqual(page.normal.ids);
    expect(page.haunted.text).toBe(page.normal.text);
    // The Haunted-only empty-photo line is shown in Haunted and not in Normal.
    expect(page.haunted.root.textContent).toContain(HAUNTED_COPY.noFiles);
    expect(page.haunted.root.querySelector('[data-haunted-art="ghost"]')).not.toBeNull();

    cleanup();
    document.body.innerHTML = '';
    const intake = await compareThemes(() => <GuidedIntake />);
    expect(intake.haunted.ids).toEqual(intake.normal.ids);
    expect(intake.haunted.text).toBe(intake.normal.text);
  });

  it('Results_Page (ResultsView NormalResult)', async () => {
    setHook({ result: normalResult });
    const { normal, haunted } = await compareThemes(() => <ResultsView id="job-1" />);
    expect(normal.ids).toContain('urgency-meter');
    expect(normal.ids).toContain('help');
    expect(haunted.ids).toEqual(normal.ids);
    expect(haunted.text).toBe(normal.text);
  });

  it('Pro_Job_Page (JobDetail)', async () => {
    serveJob(activeJob());
    const ready = (root: HTMLElement): void => {
      expect(root.textContent).toContain('Dripping pipe under the sink');
      expect(root.querySelector('[data-section]')).not.toBeNull();
      // The time zone name is added after mount in both themes; wait for it so the texts compare fairly.
      expect(root.textContent).toContain('Times are in your time zone:');
    };
    const { normal, haunted } = await compareThemes(() => <JobDetail id={PRO_ID} />, ready);
    expect(haunted.ids).toEqual(normal.ids);
    expect(haunted.text).toBe(normal.text);
  });
});

// ---------------------------------------------------------------------------
// Header art
// ---------------------------------------------------------------------------

describe('Header art (Requirements 11.1, 11.2)', () => {
  it('is 170 px on the Home_Page and aria-hidden', async () => {
    nav.pathname = '/';
    const { root } = await renderIn('haunted', <SiteHeader />);
    const art = root.querySelector('[data-haunted-art="header-silhouette"]');
    expect(art?.getAttribute('aria-hidden')).toBe('true');
    expect(art?.getAttribute('viewBox')).toBe('0 0 390 170');
    expect(root.querySelector('header')?.className).toContain('haunted:min-h-[170px]');
  });

  it.each(['/inspect/job-1', '/pro/jobs/job-123'])('is 112 px on %s and aria-hidden', async (pathname) => {
    nav.pathname = pathname;
    const { root } = await renderIn('haunted', <SiteHeader tag={pathname.startsWith('/pro') ? 'PRO' : undefined} />);
    const art = root.querySelector('[data-haunted-art="header-silhouette"]');
    expect(art?.getAttribute('aria-hidden')).toBe('true');
    expect(art?.getAttribute('viewBox')).toBe('0 0 390 112');
    expect(root.querySelector('header')?.className).toContain('haunted:min-h-[112px]');
  });

  it('has no art in the Normal theme', async () => {
    const { root } = await renderIn('normal', <SiteHeader />);
    expect(root.querySelector('[data-haunted-art]')).toBeNull();
  });

  it('marks every piece of Haunted art on the Results_Page aria-hidden', async () => {
    setHook({ result: normalResult });
    const { root } = await renderIn('haunted', <ResultsView id="job-1" />);
    const art = Array.from(root.querySelectorAll('[data-haunted-art]'));
    expect(art.length).toBeGreaterThan(0);
    for (const el of art) expect(el.getAttribute('aria-hidden')).toBe('true');
  });
});

// ---------------------------------------------------------------------------
// Ghost label
// ---------------------------------------------------------------------------

describe('Ghost label holds the real trade (Requirement 11.8)', () => {
  it('Results_Page: "Poltergeist (Plumber)" above the title, none in Normal', async () => {
    setHook({ result: normalResult });
    const normal = await renderIn('normal', <ResultsView id="job-1" />);
    expect(normal.root.querySelector('[data-ghost]')).toBeNull();
    cleanup();
    document.body.innerHTML = '';

    const { root } = await renderIn('haunted', <ResultsView id="job-1" />);
    const label = root.querySelector('[data-ghost-label]');
    expect(label?.textContent).toBe(mapTrade(normalResult.trade)?.label);
    expect(label?.textContent).toBe('Poltergeist (Plumber)');
    const title = root.querySelector('h1');
    expect(title).not.toBeNull();
    expect(label!.compareDocumentPosition(title!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('Pro_Job_Page: every ghost label contains the real trade', async () => {
    serveJob(activeJob());
    const { root } = await renderIn('haunted', <JobDetail id={PRO_ID} />, (r) => {
      expect(r.querySelector('[data-ghost]')).not.toBeNull();
    });
    for (const label of Array.from(root.querySelectorAll('[data-ghost]'))) {
      expect(label.textContent).toContain('Poltergeist (Plumber)');
    }
  });
});

// ---------------------------------------------------------------------------
// Emergency pages are always Normal
// ---------------------------------------------------------------------------

describe('Emergency_Page: no art, no ghost label, no Haunted wording (Requirements 11.9, 15.11)', () => {
  it('homeowner ResultsView emergency', async () => {
    setHook({ result: { ...emergencyResult, emergencyRule: 'GAS_SMELL' as const } });
    nav.pathname = '/inspect/job-1';
    const { root } = await renderIn(
      'haunted',
      <>
        <SiteHeader />
        <ResultsView id="job-1" />
      </>,
      (r) => expect(r.textContent).toContain(EMERGENCY_MESSAGE),
    );
    expectHauntedFree(root);
    expect(root.querySelector('[data-section]')).toBeNull();
  });

  it('Pro emergency view', async () => {
    serveJob(emergencyJob());
    nav.pathname = '/pro/jobs/job-123';
    const { root } = await renderIn(
      'haunted',
      <>
        <SiteHeader tag="PRO" />
        <JobDetail id={PRO_ID} />
      </>,
      (r) => expect(r.textContent).toContain(PRO_EMERGENCY_NOTE),
    );
    expectHauntedFree(root);
  });
});
