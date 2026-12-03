// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChatComposer } from './ChatComposer';

afterEach(() => cleanup());

describe('ChatComposer long messages', () => {
  it('still sends text over 500 characters so the server can check safety first', async () => {
    const onSend = vi.fn(async () => 'sent' as const);
    render(<ChatComposer onSend={onSend} sending={false} error={null} />);
    const text = `I smell gas ${'x'.repeat(588)}`;
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: text } });
    const button = screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    fireEvent.click(button);
    await waitFor(() => expect(onSend).toHaveBeenCalledWith(text));
  });
});