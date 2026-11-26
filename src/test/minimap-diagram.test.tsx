import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MinimapReplicationDiagram } from "@/components/portfolio/MinimapReplicationDiagram";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

function mapState() {
  return ["Client A minimap", "Client B minimap"].map((name) => screen.getByRole("button", { name }).getAttribute("aria-pressed"));
}

function costWidths(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(".mm-cost-fill")).map((el) => el.style.width);
}

describe("Minimap diagram always-on cost rules", () => {
  it("keeps the timer and hero replication visible and the cost bars above zero in every state", () => {
    vi.useFakeTimers();
    const { container } = render(<MinimapReplicationDiagram />);

    const timer = screen.getByText("Timer · ~2× per second").closest(".mm-timer");
    expect(timer).not.toBeNull();
    expect(timer?.className).toContain("border-primary");
    expect(screen.getByText("always running")).toBeInTheDocument();
    const heroRows = screen.getAllByText("always replicated").map((row) => row.closest(".mm-hero"));
    expect(heroRows).toHaveLength(2);
    for (const row of heroRows) expect(row?.className).toContain("border-primary");
    expect(screen.queryByText("already replicated")).toBeNull();
    expect(costWidths(container)).toEqual(["10%", "10%"]);

    fireEvent.click(screen.getByRole("button", { name: "Client A minimap" }));
    expect(costWidths(container)).toEqual(["40%", "40%"]);

    fireEvent.click(screen.getByRole("button", { name: "Client B minimap" }));
    expect(costWidths(container)).toEqual(["70%", "70%"]);

    fireEvent.click(screen.getByRole("button", { name: "Client A minimap" }));
    fireEvent.click(screen.getByRole("button", { name: "Client B minimap" }));
    expect(mapState()).toEqual(["false", "false"]);
    expect(costWidths(container)).toEqual(["10%", "10%"]);
    expect(screen.getByText("always running")).toBeInTheDocument();
    expect(screen.getAllByText("always replicated")).toHaveLength(2);
    expect(screen.getByText("illustrative, not measured")).toBeInTheDocument();
  });
});

describe("Minimap diagram interaction rules", () => {
  it("loops through the five specified states every three seconds", () => {
    vi.useFakeTimers();
    render(<MinimapReplicationDiagram />);
    expect(mapState()).toEqual(["false", "false"]);
    for (const state of [["true", "false"], ["true", "true"], ["false", "true"], ["false", "false"], ["false", "false"], ["true", "false"]]) {
      act(() => { vi.advanceTimersByTime(3000); });
      expect(mapState()).toEqual(state);
    }
  });

  it("stops the loop when either client is manually toggled", () => {
    vi.useFakeTimers();
    render(<MinimapReplicationDiagram />);
    fireEvent.click(screen.getByRole("button", { name: "Client B minimap" }));
    expect(mapState()).toEqual(["false", "true"]);
    act(() => { vi.advanceTimersByTime(12000); });
    expect(mapState()).toEqual(["false", "true"]);
    fireEvent.click(screen.getByRole("button", { name: "Client A minimap" }));
    expect(mapState()).toEqual(["true", "true"]);
  });

  it("pauses and resumes the loop from the current state", () => {
    vi.useFakeTimers();
    render(<MinimapReplicationDiagram />);
    act(() => { vi.advanceTimersByTime(3000); });
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    act(() => { vi.advanceTimersByTime(9000); });
    expect(mapState()).toEqual(["true", "false"]);
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    expect(mapState()).toEqual(["true", "false"]);
    act(() => { vi.advanceTimersByTime(3000); });
    expect(mapState()).toEqual(["true", "true"]);
  });

  it("starts with A open and B closed without an auto loop under reduced motion", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: true, media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(),
      addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
    }));
    render(<MinimapReplicationDiagram />);
    expect(mapState()).toEqual(["true", "false"]);
    act(() => { vi.advanceTimersByTime(15000); });
    expect(mapState()).toEqual(["true", "false"]);
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Client B minimap" }));
    expect(mapState()).toEqual(["true", "true"]);
  });
});