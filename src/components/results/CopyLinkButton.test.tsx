// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CopyLinkButton } from "./CopyLinkButton";

function setClipboard(writeText: (t: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
}

describe("CopyLinkButton (Requirements 4.5-4.7)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("has the accessible name and a 44 px minimum height class", () => {
    render(<CopyLinkButton />);
    const button = screen.getByRole("button", { name: "Copy link to this page" });
    expect(button.className).toContain("min-h-[44px]");
  });

  it("copies the page address and shows 'Link copied' for at least 2 seconds", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    render(<CopyLinkButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link to this page" }));
    });
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    const text = screen.getByText("Link copied");
    expect(text.parentElement?.getAttribute("aria-live")).toBe("polite");
    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(screen.queryByText("Link copied")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText("Link copied")).toBeNull();
  });

  it("shows the read-only fallback box with the address selected when copying fails", async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    render(<CopyLinkButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link to this page" }));
    });
    expect(screen.queryByText("Link copied")).toBeNull();
    const box = screen.getByLabelText("Page address to copy") as HTMLInputElement;
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe(window.location.href);
    expect(box.selectionStart).toBe(0);
    expect(box.selectionEnd).toBe(box.value.length);
  });
});
