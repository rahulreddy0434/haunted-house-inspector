// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { UseInspectionReturn } from "@/hooks/useInspection";
import { emergencyResult, normalResult } from "@/test/inspectionFixtures";
import { RESULTS_LAYOUT } from "@/lib/layout/sections";
import { EMERGENCY_REASON_SENTENCES } from "@/lib/emergency/reasons";
import { EMERGENCY_MESSAGE } from "./EmergencyBanner";
import { CopyLinkButton } from "./CopyLinkButton";

const hook = vi.hoisted(() => ({ value: null as unknown as UseInspectionReturn }));
vi.mock("@/hooks/useInspection", () => ({ useInspection: () => hook.value }));
vi.mock("@/hooks/useStatusPolling", () => ({
  useStatusPolling: () => ({ view: null, gone: false, applyView: () => {} }),
}));
vi.mock("@/components/ui/chat/ChatPanel", () => ({
  ChatPanel: () => <div data-testid="chat-panel-mock" />,
}));
import { ResultsView } from "./ResultsView";

function setHook(v: Partial<UseInspectionReturn>) {
  hook.value = { result: null, loading: false, error: null, notFound: false, markEmergency: () => {}, ...v };
}

afterEach(() => cleanup());

describe("RESULTS_LAYOUT order (Requirements 15.9, 17.7)", () => {
  it("phone order ends: safe things, chat, tracker, booking, notice with copy link, help", () => {
    expect(RESULTS_LAYOUT.phone.slice(-6)).toEqual([
      "safe-things",
      "chat",
      "job-tracker",
      "booking",
      "notice-copy-link",
      "help",
    ]);
  });

  it("back-link + left + right + help equals phone", () => {
    const { left, right } = RESULTS_LAYOUT.desktop;
    expect(["back-link", ...left, ...right, "help"]).toEqual([...RESULTS_LAYOUT.phone]);
  });

  it("the rendered DOM follows RESULTS_LAYOUT.phone", () => {
    setHook({ result: normalResult });
    const { container } = render(<ResultsView id="job-1" />);
    const rendered = Array.from(container.querySelectorAll("[data-section]")).map((n) =>
      n.getAttribute("data-section"),
    );
    // Empty slots (such as safe-things with no steps) render nothing, so compare in order.
    const expected = RESULTS_LAYOUT.phone.filter((s) => rendered.includes(s));
    expect(rendered).toEqual(expected);
    for (const s of ["back-link", "urgency", "chat", "job-tracker", "booking", "notice-copy-link", "help"]) {
      expect(rendered).toContain(s);
    }
  });
});

describe("Urgency badge slot (Requirements 7, 19.5)", () => {
  const ALL = ["monitor", "soon", "urgent"] as const;
  const LABELS = { monitor: "Monitor", soon: "Soon", urgent: "Urgent" } as const;
  const MARKS = { monitor: "✓", soon: "●", urgent: "▲" } as const;

  it.each(ALL)("shows one badge for %s, with its label and mark, in the urgency slot", (urgency) => {
    setHook({ result: { ...normalResult, urgency } });
    const { container } = render(<ResultsView id="x" />);
    const slot = container.querySelector("[data-section='urgency']")!;
    const badges = slot.querySelectorAll("[data-urgency]");
    expect(badges).toHaveLength(1);
    expect(badges[0].getAttribute("data-urgency")).toBe(urgency);
    expect(badges[0].textContent).toContain(LABELS[urgency]);
    expect(badges[0].textContent).toContain(MARKS[urgency]);
    for (const other of ALL.filter((u) => u !== urgency)) {
      expect(slot.textContent).not.toContain(LABELS[other]);
    }
    expect(slot.textContent).not.toContain("Emergency");
    expect(container.textContent).not.toContain("Emergency");
    // No four-step meter any more.
    expect(container.querySelector("ol[aria-label='Urgency']")).toBeNull();
    expect(container.querySelector("[aria-current='step'][data-meter-step]")).toBeNull();
  });
});

describe("Copy link placement (Requirements 4, 19)", () => {
  it("puts the button after the notice text in the same section, stacked, not side by side", () => {
    setHook({ result: normalResult });
    const { container } = render(<ResultsView id="job-1" />);
    const section = container.querySelector("[data-section='notice-copy-link']")!;
    const notice = section.querySelector("p")!;
    const button = screen.getByRole("button", { name: "Copy link to this page" });
    expect(section.contains(button)).toBe(true);
    expect(notice.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(notice.parentElement?.className).toContain("flex-col");
    expect(section.innerHTML).not.toMatch(/flex-row/);
    expect(button.className).toContain("whitespace-nowrap");
  });
});

describe("CopyLinkButton (Requirements 4.5, 4.6, 4.9)", () => {
  function setClipboard(writeText: (t: string) => Promise<void>) {
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  }
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("copies window.location.href and announces 'Link copied' in a polite live region for 2 s", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard(writeText);
    render(<CopyLinkButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link to this page" }));
    });
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(screen.getByText("Link copied").closest("[aria-live]")?.getAttribute("aria-live")).toBe("polite");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText("Link copied")).not.toBeNull();
  });

  it("shows a read-only box with the address selected when copying is rejected", async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error("denied")));
    render(<CopyLinkButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy link to this page" }));
    });
    const box = screen.getByLabelText("Page address to copy") as HTMLInputElement;
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe(window.location.href);
    expect(box.selectionStart).toBe(0);
    expect(box.selectionEnd).toBe(box.value.length);
    expect(screen.queryByText("Link copied")).toBeNull();
  });
});

describe("Emergency page (Requirements 5.1, 5.2, 15.4, 15.6)", () => {
  const result = { ...emergencyResult, emergencyRule: "GAS_SMELL" as const };

  it("shows banner, reason directly under it, badge, h1 and the new-inspection link, in order", () => {
    setHook({ result });
    const { container } = render(<ResultsView id="x" />);
    const main = container.firstElementChild as HTMLElement;
    const banner = screen.getByText(EMERGENCY_MESSAGE);
    const reason = screen.getByText(EMERGENCY_REASON_SENTENCES.GAS_SMELL);
    // The banner's outermost element is a direct child of the wrapper that holds the reason line.
    let bannerRoot: HTMLElement = banner;
    while (bannerRoot.parentElement && bannerRoot.parentElement !== reason.parentElement) {
      bannerRoot = bannerRoot.parentElement;
    }
    expect(bannerRoot.nextElementSibling).toBe(reason);
    const badge = screen.getByText("Emergency");
    const h1 = screen.getByRole("heading", { level: 1 });
    const link = screen.getByRole("link", { name: "Start a new inspection" });
    expect(h1.textContent).toBe("Possible emergency");
    expect(link.getAttribute("href")).toBe("/");
    const follows = (a: Node, b: Node) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(reason, badge)).toBe(true);
    expect(follows(badge, h1)).toBe(true);
    expect(follows(h1, link)).toBe(true);
    // Nothing else: the only link is the new-inspection link, and there are no buttons.
    expect(main.querySelectorAll("a")).toHaveLength(1);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("has no copy button, notice, tracker, meter, chat, help or data-section on the page", () => {
    setHook({ result });
    const { container } = render(<ResultsView id="x" />);
    expect(screen.queryByRole("button", { name: /copy/i })).toBeNull();
    expect(screen.queryByText("Link copied")).toBeNull();
    expect(container.textContent).not.toContain("Anyone with this page's link");
    expect(screen.queryByRole("region", { name: "Job status" })).toBeNull();
    expect(container.querySelector("ol[aria-label='Urgency']")).toBeNull();
    expect(screen.queryByTestId("chat-panel-mock")).toBeNull();
    expect(screen.queryByText(/help/i, { selector: "h2, h3" })).toBeNull();
    expect(container.querySelector("[data-section]")).toBeNull();
  });
});

describe("Main landmark (one per page, supplied by the layout)", () => {
  it.each([
    ["result page", normalResult],
    ["emergency page", emergencyResult],
  ])("the %s adds no main of its own", (_name, result) => {
    setHook({ result });
    const { container } = render(
      <main id="main-content">
        <ResultsView id="job-1" />
      </main>,
    );
    expect(container.querySelectorAll("main, [role='main']")).toHaveLength(1);
  });
});
