// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BriefSection } from './JobSections';

const BRIEF = 'Dripping pipe under the kitchen sink.';

function setClipboard(writeText: (v: string) => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
}

function renderBrief() {
  return render(<BriefSection job={{ jobBrief: BRIEF, followUpQuestions: ['A?', 'B?'] }} />);
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Pro job page: Copy job brief', () => {
  it('shows a 44 px button named "Copy job brief" inside the brief section', () => {
    renderBrief();
    const button = screen.getByRole('button', { name: 'Copy job brief' });
    expect(button.className).toContain('min-h-[44px]');
    expect(button.closest('section')?.textContent).toContain(BRIEF);
  });

  it('copies the brief and confirms in a polite live region', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    renderBrief();
    await userEvent.click(screen.getByRole('button', { name: 'Copy job brief' }));
    expect(writeText).toHaveBeenCalledWith(BRIEF);
    const confirmation = await screen.findByText('Copied!');
    expect(confirmation.closest('[aria-live="polite"]')).not.toBeNull();
  });

  it('shows a read-only box with the text selected when copying fails', async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    renderBrief();
    await userEvent.click(screen.getByRole('button', { name: 'Copy job brief' }));
    const box = (await screen.findByLabelText('Job brief text to copy')) as HTMLTextAreaElement;
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe(BRIEF);
    expect(box.selectionStart).toBe(0);
    expect(box.selectionEnd).toBe(BRIEF.length);
  });
});
