import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { JobListItem } from '@/components/pro/JobListItem';
import { JobTable } from '@/components/pro/JobTable';
import { RespondPanel } from '@/components/pro/ActionPanel';
import type { UseProActionsResult } from '@/hooks/useProActions';
import type { JobStatus, ProJobDetailActive, ProJobListItem } from '@/types/job';

const NOW = new Date('2026-03-10T12:00:00.000Z');
const TOMORROW = '2026-03-11T15:00:00.000Z';

function listItem(overrides: Partial<ProJobListItem> = {}): ProJobListItem {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    createdAt: '2026-03-09T10:00:00.000Z',
    urgency: 'soon',
    trade: 'Plumber',
    location: 'Kitchen',
    status: 'booked',
    bookedSlot: TOMORROW,
    ...overrides,
  };
}

function detail(status: Exclude<JobStatus, 'emergency'>, bookedSlot?: string): ProJobDetailActive {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    createdAt: '2026-03-09T10:00:00.000Z',
    status,
    urgency: 'soon',
    likelyIssue: 'Leak',
    trade: 'Plumber',
    confidence: 0.7,
    costRangeLow: 100,
    costRangeHigh: 200,
    jobBrief: 'Brief',
    followUpQuestions: ['a?', 'b?'],
    answers: { location: 'Kitchen', duration: '', recentChanges: '' },
    infoRequests: [],
    replies: [],
    photos: [],
    ...(bookedSlot ? { bookedSlot } : {}),
  } as ProJobDetailActive;
}

const ACTIONS = { pending: false, message: null, failedPath: null, send: vi.fn() } as unknown as UseProActionsResult;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('booking countdown on the Pro job page', () => {
  it.each([
    ['2026-03-10T15:00:00.000Z', 'Today'],
    [TOMORROW, 'Tomorrow'],
    ['2026-03-14T15:00:00.000Z', 'In 4 days'],
    ['2026-03-09T15:00:00.000Z', 'The booked time has passed.'],
  ])('shows the line under the booked slot %s', (slot, text) => {
    render(<RespondPanel job={detail('booked', slot)} actions={ACTIONS} />);
    expect(screen.getByTestId('booking-countdown').textContent).toBe(text);
  });

  it.each<Exclude<JobStatus, 'emergency'>>(['new', 'info_requested', 'accepted', 'declined'])(
    'shows no line for status %s',
    (status) => {
      render(<RespondPanel job={detail(status)} actions={ACTIONS} />);
      expect(screen.queryByTestId('booking-countdown')).toBeNull();
    },
  );
});

describe('booking countdown in the Pro job list', () => {
  it('shows the line in the table Status cell and the phone card for a booked job', () => {
    const job = listItem();
    const table = render(<JobTable jobs={[job]} />);
    const cell = within(table.container).getByText('Booked').closest('td') as HTMLElement;
    expect(within(cell).getByTestId('booking-countdown').textContent).toBe('Tomorrow');
    cleanup();

    render(
      <ul>
        <JobListItem job={job} />
      </ul>,
    );
    const line = screen.getByTestId('booking-countdown');
    expect(line.textContent).toBe('Tomorrow');
    expect(line.tagName).toBe('SPAN');
  });

  it('shows the passed text for a past slot', () => {
    render(<JobTable jobs={[listItem({ bookedSlot: '2026-03-09T15:00:00.000Z' })]} />);
    expect(screen.getByTestId('booking-countdown').textContent).toBe('The booked time has passed.');
  });

  it.each<JobStatus>(['new', 'info_requested', 'accepted', 'declined'])('shows no line for %s rows', (status) => {
    const job = listItem({ status, bookedSlot: TOMORROW });
    render(<JobTable jobs={[job]} />);
    render(
      <ul>
        <JobListItem job={job} />
      </ul>,
    );
    expect(screen.queryByTestId('booking-countdown')).toBeNull();
  });

  it('shows no line for a booked row without a slot', () => {
    render(<JobTable jobs={[listItem({ bookedSlot: undefined })]} />);
    expect(screen.queryByTestId('booking-countdown')).toBeNull();
  });

  it('shows no line for emergency rows', () => {
    const job = listItem({ status: 'emergency', urgency: 'emergency', trade: null });
    render(<JobTable jobs={[job]} />);
    render(
      <ul>
        <JobListItem job={job} />
      </ul>,
    );
    expect(screen.queryByTestId('booking-countdown')).toBeNull();
  });
});
