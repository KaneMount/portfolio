import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MinimapReplicationDiagram } from "@/components/portfolio/MinimapReplicationDiagram";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

function mapState() {
  return ["Client A minimap", "Client B minimap"].map((name) => screen.getByRole("button", { name }).getAttribute("aria-pressed"));
}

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