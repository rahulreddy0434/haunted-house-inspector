// @vitest-environment jsdom
// Judge-test polish (screens-polish Requirement 20): the value line and the higher sample button.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Home from '@/app/page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(() => cleanup());

const VALUE_LINE =
  'Get a plain-English idea of what it might be, who to call, how urgent it is and a rough cost range.';
const DROP_LINE = 'Add up to 5 photos, or one video up to 30 seconds.';
const SAMPLE_LABEL = 'No photo handy? Try it with a sample photo';

function before(a: Node, b: Node): boolean {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('Home page value line', () => {
  it('shows the value line under the title and above the photo-limit line', () => {
    render(<Home />);
    const title = screen.getByRole('heading', { level: 1, name: 'Upload a photo or video of your problem.' });
    const value = screen.getByText(VALUE_LINE);
    const drop = screen.getByText(DROP_LINE);
    expect(before(title, value)).toBe(true);
    expect(before(value, drop)).toBe(true);
  });
});

describe('Home page sample button', () => {
  it('is one secondary button with the new label, above the safety question and the drop area', () => {
    const { container } = render(<Home />);
    const matches = screen.getAllByRole('button', { name: /sample photo/ });
    expect(matches).toHaveLength(1);
    const button = screen.getByRole('button', { name: SAMPLE_LABEL });
    expect(button).toBe(matches[0]);

    expect(before(screen.getByText(VALUE_LINE), button)).toBe(true);
    const safety = screen.getByRole('group', { name: /^Is any of this happening right now\?/ });
    expect(before(button, safety)).toBe(true);
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(before(button, fileInput)).toBe(true);
  });

  it('keeps the safety question as the first question of Step 1', () => {
    render(<Home />);
    const groups = screen.getAllByRole('group');
    expect(groups[0].textContent).toMatch(/Is any of this happening right now\?/);
  });

  it('is hidden once a file is selected', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:test');
    URL.revokeObjectURL = vi.fn();
    const { container } = render(<Home />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['x'], 'mine.jpg', { type: 'image/jpeg' })] } });
    await screen.findByText('mine.jpg');
    expect(screen.queryByRole('button', { name: SAMPLE_LABEL })).toBeNull();
  });
});