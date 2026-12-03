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

describe('ChatComposer Enter key', () => {
  function setup(sending = false) {
    const onSend = vi.fn(async () => 'sent' as const);
    render(<ChatComposer onSend={onSend} sending={sending} error={null} />);
    const box = screen.getByLabelText('Your message') as HTMLTextAreaElement;
    return { onSend, box };
  }

  it('sends the message on Enter and does not add a new line', async () => {
    const { onSend, box } = setup();
    fireEvent.change(box, { target: { value: 'Hello there' } });
    const notCancelled = fireEvent.keyDown(box, { key: 'Enter' });
    expect(notCancelled).toBe(false);
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
    expect(onSend).toHaveBeenCalledWith('Hello there');
    await waitFor(() => expect(box.value).toBe(''));
  });

  it('does not send on Shift+Enter and leaves the new line to the browser', () => {
    const { onSend, box } = setup();
    fireEvent.change(box, { target: { value: 'Line one' } });
    const notCancelled = fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(notCancelled).toBe(true);
    expect(onSend).not.toHaveBeenCalled();
    expect(box.value).toBe('Line one');
  });

  it('keeps a typed new line in the sent text', async () => {
    const { onSend, box } = setup();
    fireEvent.change(box, { target: { value: 'Line one\nLine two' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(onSend).toHaveBeenCalledWith('Line one\nLine two'));
  });

  it('never sends an empty or spaces-only message', () => {
    const { onSend, box } = setup();
    fireEvent.keyDown(box, { key: 'Enter' });
    fireEvent.change(box, { target: { value: '   \n  ' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
    expect((screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('does not send on Enter while a send is in progress', () => {
    const { onSend, box } = setup(true);
    fireEvent.change(box, { target: { value: 'Hello' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('ignores Enter while an input method is composing text', () => {
    const { onSend, box } = setup();
    fireEvent.change(box, { target: { value: 'Hello' } });
    fireEvent.keyDown(box, { key: 'Enter', isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('still sends with the Send button', async () => {
    const { onSend, box } = setup();
    fireEvent.change(box, { target: { value: 'By button' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(onSend).toHaveBeenCalledWith('By button'));
  });

  it('keeps the text when the send is refused', async () => {
    const onSend = vi.fn(async () => 'refused' as const);
    render(<ChatComposer onSend={onSend} sending={false} error={null} />);
    const box = screen.getByLabelText('Your message') as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: 'Keep me' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(1));
    expect(box.value).toBe('Keep me');
  });
});