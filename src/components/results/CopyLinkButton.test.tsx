// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CopyLinkButton } from "./CopyLinkButton";
import { CopyBriefButton } from "./CopyBriefButton";
import { SECONDARY_BUTTON } from "@/components/ui/styles";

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

  it("is a secondary button like Copy job brief: same recipe, copy icon, one-line label", () => {
    render(<CopyLinkButton />);
    const button = screen.getByRole("button", { name: "Copy link to this page" });
    for (const cls of SECONDARY_BUTTON.split(/\s+/)) expect(button.className).toContain(cls);
    expect(button.className).toContain("whitespace-nowrap");
    expect(button.className).toContain("haunted:");
    const icon = button.querySelector("svg[data-icon='copy']");
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    cleanup();
    render(<CopyBriefButton jobBrief="x" />);
    const brief = screen.getByRole("button", { name: "Copy job brief" });
    expect(brief.querySelector("svg")?.innerHTML).toBe(icon?.innerHTML);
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
