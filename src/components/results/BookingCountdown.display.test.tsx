import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { BookingControls } from '@/components/results/BookingControls';
import type { UseStatusPollingReturn } from '@/hooks/useStatusPolling';
import type { HomeownerStatusView } from '@/types/job';

const NOW = new Date('2026-03-10T12:00:00.000Z');

function polling(view: HomeownerStatusView | null): UseStatusPollingReturn {
  return {
    view,
    gone: false,
    refreshNow: vi.fn(),
    applyView: vi.fn(),
  } as unknown as UseStatusPollingReturn;
}

function renderControls(view: HomeownerStatusView | null) {
  return render(<BookingControls id="11111111-1111-4111-8111-111111111111" polling={polling(view)} />);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('booking countdown on the homeowner confirmation', () => {
  it.each([
    ['2026-03-10T15:00:00.000Z', 'Today'],
    ['2026-03-11T15:00:00.000Z', 'Tomorrow'],
    ['2026-03-14T15:00:00.000Z', 'In 4 days'],
    ['2026-03-09T15:00:00.000Z', 'The booked time has passed.'],
  ])('shows the line for a booked slot %s', (slot, text) => {
    renderControls({ status: 'booked', bookedSlot: slot });
    expect(screen.getByTestId('booking-countdown').textContent).toBe(text);
    expect(screen.getByText(/Your booking is confirmed/)).toBeTruthy();
  });

  it('is a plain paragraph with the muted style and no live region', () => {
    renderControls({ status: 'booked', bookedSlot: '2026-03-11T15:00:00.000Z' });
    const line = screen.getByTestId('booking-countdown');
    expect(line.tagName).toBe('P');
    expect(line.getAttribute('aria-live')).toBeNull();
    expect(line.className).toContain('haunted:text-haunted-muted');
  });

  it.each<HomeownerStatusView>([
    { status: 'new' },
    { status: 'info_requested', question: 'Is it dripping?' },
    { status: 'accepted', offeredSlots: ['2026-03-11T15:00:00.000Z'] },
    { status: 'declined' },
  ])('shows no line for status $status', (view) => {
    renderControls(view);
    expect(screen.queryByTestId('booking-countdown')).toBeNull();
  });

  it('shows no line for an emergency', () => {
    renderControls({ status: 'emergency', message: 'x' });
    expect(screen.queryByTestId('booking-countdown')).toBeNull();
  });
});
