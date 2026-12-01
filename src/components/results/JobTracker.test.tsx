// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { JobTracker } from './JobTracker';
import type { UseStatusPollingReturn } from '@/hooks/useStatusPolling';
import type { HomeownerStatusView } from '@/types/job';
import { HOMEOWNER_STATUS_TEXT, STATUS_SAFETY_LINE } from '@/lib/jobs/copy';
import { TRACKER_STEPS } from '@/lib/jobs/trackerView';

afterEach(cleanup);

function polling(view: HomeownerStatusView | null, extra: Partial<UseStatusPollingReturn> = {}) {
  return {
    view,
    loaded: true,
    updateFailed: false,
    refreshing: false,
    gone: false,
    refresh: vi.fn(),
    refreshNow: vi.fn(),
    applyView: vi.fn(),
    ...extra,
  } as unknown as UseStatusPollingReturn;
}

describe('JobTracker', () => {
  it('lists the four steps and marks exactly one as the current step', () => {
    render(<JobTracker id="j" polling={polling({ status: 'new' })} />);
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.textContent?.replace(/ \(done\)|Current step/g, ''))).toEqual([...TRACKER_STEPS]);
    expect(screen.getAllByText('Current step')).toHaveLength(1);
    expect(items[1].getAttribute('aria-current')).toBe('step');
    expect(items[0].textContent).toContain('(done)');
    expect(screen.getByRole('status').textContent).toBe(HOMEOWNER_STATUS_TEXT.new);
    expect(screen.getByText('Updates every 30 seconds.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Refresh' }).className).toContain('min-h-11');
  });

  it('moves the current step with the status', () => {
    render(
      <JobTracker id="j" polling={polling({ status: 'accepted', offeredSlots: ['2030-03-01T09:00:00.000Z'] })} />,
    );
    expect(screen.getAllByRole('listitem')[2].getAttribute('aria-current')).toBe('step');
  });

  it('shows the end state for declined, without steps or polling controls', () => {
    render(<JobTracker id="j" polling={polling({ status: 'declined', reason: 'Too far away' })} />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByRole('status').textContent).toBe(HOMEOWNER_STATUS_TEXT.declined);
    expect(screen.getByText('Too far away')).toBeTruthy();
    expect(screen.getByText(STATUS_SAFETY_LINE)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Refresh' })).toBeNull();
  });

  it('shows no tracker for an emergency view', () => {
    render(
      <JobTracker id="j" polling={polling({ status: 'emergency', message: 'x' })} />,
    );
    expect(screen.queryByText('Current step')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Refresh' })).toBeNull();
  });
});
