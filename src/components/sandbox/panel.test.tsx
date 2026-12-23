import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { openPage } from "@/test/openPage";

describe("the panel", () => {
  it("copies the prompt exactly as it reads", async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    const page = await openPage("glassmorphism");
    await user.click(page.panel.getByRole("radio", { name: "Milky" }));
    await user.click(screen.getByRole("button", { name: "Copy prompt" }));
    expect(write).toHaveBeenCalledWith(page.prompt());
    expect(page.prompt()).toContain("48% white fill");
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("says so when the browser refuses to copy", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    await openPage("glassmorphism");
    await user.click(screen.getByRole("button", { name: "Copy prompt" }));
    expect(await screen.findByRole("button", { name: "Copy failed" })).toBeInTheDocument();
  });

  it("shuffles to a new prompt and resets to the first one", async () => {
    const user = userEvent.setup();
    const page = await openPage("rice-the-design");
    const first = page.prompt();
    await user.click(screen.getByRole("button", { name: "Shuffle" }));
    expect(page.prompt()).not.toBe(first);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(page.prompt()).toBe(first);
  });

  it("works from the keyboard: arrows on a slider and a choice, Space on a switch, typing in a text box", async () => {
    const user = userEvent.setup();
    const page = await openPage("visual-hierarchy");
    act(() => page.panel.getByRole("slider", { name: "Headline size" }).focus());
    await user.keyboard("{ArrowRight}");
    expect(page.prompt()).toContain("at 1.7x the body size");
    act(() => page.panel.getByRole("radio", { name: "Muted" }).focus());
    await user.keyboard("{ArrowLeft}");
    expect(page.prompt()).toContain("slightly softer");
    act(() => page.panel.getByRole("switch", { name: "One main button" }).focus());
    await user.keyboard(" ");
    expect(page.prompt()).toContain("two actions of equal weight");
    await user.clear(page.panel.getByRole("textbox", { name: "Headline text" }));
    await user.keyboard("Ship it");
    expect(page.prompt()).toContain("make “Ship it” the one dominant headline");
  });
});
