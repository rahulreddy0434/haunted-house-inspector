import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JobList, type JobListProps } from './JobList';
import type { ProJobListItem } from '@/types/job';

const JOB: ProJobListItem = {
  id: '11111111-1111-4111-8111-111111111111',
  createdAt: '2025-03-04T10:30:00.000Z',
  urgency: 'urgent',
  trade: 'Plumber',
  location: 'Springfield, IL',
  status: 'new',
};

function renderList(overrides: Partial<JobListProps> = {}) {
  const props: JobListProps = {
    jobs: [JOB],
    error: null,
    refreshing: false,
    onRefresh: vi.fn(),
    ...overrides,
  };
  render(<JobList {...props} />);
  return props;
}

afterEach(() => {
  cleanup();
});

describe('JobList', () => {
  // Both the table (lg and up) and the cards (below lg) are in the DOM, so every job has two
  // links. Tests scope to one set; CSS (`hidden` / `lg:hidden`) shows only one at a time.
  it('shows badge, trade, location, time and status label in a link to the job (cards)', () => {
    renderList();
    const link = within(screen.getByTestId('jobs-cards')).getByRole('link');
    expect(link.getAttribute('href')).toBe(`/pro/jobs/${JOB.id}`);
    expect(within(link).getByText('Urgent — act today')).toBeTruthy();
    expect(within(link).getByText('Plumber')).toBeTruthy();
    expect(within(link).getByText('Springfield, IL')).toBeTruthy();
    expect(within(link).getByText('New')).toBeTruthy();
    const time = link.querySelector('time');
    expect(time?.getAttribute('datetime')).toBe(JOB.createdAt);
  });

  it('shows the same facts in the table row, with a link named by location and status', () => {
    renderList();
    const table = screen.getByTestId('jobs-table');
    const link = within(table).getByRole('link', { name: 'Springfield, IL, New' });
    expect(link.getAttribute('href')).toBe(`/pro/jobs/${JOB.id}`);
    const row = link.closest('tr') as HTMLElement;
    expect(within(row).getByText('Urgent — act today')).toBeTruthy();
    expect(within(row).getByText('Plumber')).toBeTruthy();
    expect(within(row).getByText('New')).toBeTruthy();
    expect(row.querySelector('time')?.getAttribute('datetime')).toBe(JOB.createdAt);
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((th) => th.textContent),
    ).toEqual(['Urgency', 'Where in the home', 'Trade', 'Received', 'Status']);
  });

  it('shows the status label for other statuses', () => {
    renderList({ jobs: [{ ...JOB, status: 'info_requested' }] });
    expect(screen.getAllByText("Waiting for the homeowner's reply").length).toBeGreaterThan(0);
  });

  it('shows an em dash and no trade for an emergency item, in table and cards', () => {
    renderList({ jobs: [{ ...JOB, urgency: 'emergency', trade: null, status: 'emergency' }] });
    const link = within(screen.getByTestId('jobs-cards')).getByRole('link');
    expect(within(link).getAllByText('Emergency').length).toBeGreaterThan(0);
    expect(within(link).queryByText('Plumber')).toBeNull();
    const row = within(screen.getByTestId('jobs-table')).getByRole('link').closest('tr') as HTMLElement;
    expect(within(row).getByText('\u2014')).toBeTruthy();
    expect(row.className).toContain('bg-normal-emergency-row');
    expect(
      screen.getByText('Emergency jobs show no trade and no actions. The homeowner was told to call 911.'),
    ).toBeTruthy();
  });

  it('shows the heading, intro text and chips with counts, All selected first', () => {
    renderList({
      jobs: [JOB, { ...JOB, id: 'b', status: 'booked' }, { ...JOB, id: 'c', status: 'new' }],
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Jobs' })).toBeTruthy();
    expect(screen.getByText('The newest 50 jobs from the last 30 days.')).toBeTruthy();
    const chips = within(screen.getByRole('group', { name: 'Filter jobs' })).getAllByRole('button');
    expect(chips.map((c) => c.textContent?.replace('✓', ''))).toEqual([
      'All (3)',
      'New (2)',
      'Waiting for reply (0)',
      'Accepted (0)',
      'Booked (1)',
      'Emergency (0)',
    ]);
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips[1].getAttribute('aria-pressed')).toBe('false');
  });

  it('filters loaded jobs without a request, and shows a message when none match', async () => {
    const user = userEvent.setup();
    const { onRefresh } = renderList({ jobs: [JOB, { ...JOB, id: 'b', status: 'booked' }] });
    await user.click(screen.getByRole('button', { name: 'Booked (1)' }));
    expect(within(screen.getByTestId('jobs-cards')).getAllByRole('link')).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Emergency (0)' }));
    expect(screen.getByText('No jobs match this filter.')).toBeTruthy();
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it('keeps the selected chip and updates counts when the list changes', async () => {
    const user = userEvent.setup();
    const props: JobListProps = { jobs: [JOB], error: null, refreshing: false, onRefresh: vi.fn() };
    const { rerender } = render(<JobList {...props} />);
    await user.click(screen.getByRole('button', { name: 'New (1)' }));
    rerender(<JobList {...props} jobs={[JOB, { ...JOB, id: 'b' }]} />);
    const chip = screen.getByRole('button', { name: 'New (2)' });
    expect(chip.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows "No jobs yet." for an empty list', () => {
    renderList({ jobs: [] });
    expect(screen.getByText('No jobs yet.')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows "Loading jobs…" with role status while loading and disables Refresh', () => {
    renderList({ jobs: [], loading: true });
    expect(screen.getByRole('status').textContent).toBe('Loading jobs…');
    expect(screen.queryByText('No jobs yet.')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Filter jobs' })).toBeNull();
    expect((screen.getByRole('button', { name: 'Refresh' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows the error in role alert above the kept list', () => {
    renderList({ error: 'Something went wrong.' });
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('Something went wrong.');
    const link = within(screen.getByTestId('jobs-cards')).getByRole('link');
    expect(alert.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('disables Refresh while refreshing and does not call onRefresh', async () => {
    const props = renderList({ refreshing: true });
    const button = screen.getByRole('button', { name: 'Refresh' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    await userEvent.setup().click(button);
    expect(props.onRefresh).not.toHaveBeenCalled();
  });

  it('calls onRefresh when Refresh is clicked', async () => {
    const props = renderList();
    const button = screen.getByRole('button', { name: 'Refresh' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    await userEvent.setup().click(button);
    expect(props.onRefresh).toHaveBeenCalledTimes(1);
  });

  it('renders HTML-looking location text literally', () => {
    const location = '<script>alert(1)</script><b>x</b>';
    const { container } = render(<JobList jobs={[{ ...JOB, location }]} error={null} refreshing={false} onRefresh={() => {}} />);
    expect(screen.getAllByText(location).length).toBeGreaterThan(0);
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
  });
});
