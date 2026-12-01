import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { UrgencyMeter } from "./UrgencyMeter";
import { URGENCY_METER_STEPS, currentMeterIndex } from "@/lib/jobs/urgencyMeter";

describe("UrgencyMeter", () => {
  it("lists the four steps in order", () => {
    expect([...URGENCY_METER_STEPS]).toEqual(["monitor", "soon", "urgent", "emergency"]);
    expect(currentMeterIndex("soon")).toBe(1);
  });

  it.each(["monitor", "soon", "urgent"] as const)("marks only %s as current, with text on every step", (urgency) => {
    const { container } = render(<UrgencyMeter urgency={urgency} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    const current = container.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0].getAttribute("data-meter-step")).toBe(urgency);
    expect(current[0].querySelector(`[data-urgency="${urgency}"]`)).not.toBeNull();
    for (const item of items) expect(item.textContent?.trim().length).toBeGreaterThan(2);
    for (const label of ["Monitor", "Soon", "Urgent", "Emergency"]) {
      expect(container.textContent).toContain(label);
    }
  });
});
