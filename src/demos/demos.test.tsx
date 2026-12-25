import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { detectWebGL } from "@/lib/webgl";
import { fbm } from "@/shaders/fbm";
import { phong } from "@/shaders/phong";
import { occludedMetal } from "@/shaders/specularOcclusion";
import { toon } from "@/shaders/toon";
import { openPage } from "@/test/openPage";

const press = (element: HTMLElement, key: string, options = {}) =>
  act(() => {
    element.focus();
    fireEvent.keyDown(element, { key, ...options });
  });

describe("stages that change the prompt", () => {
  it("wireframe: clicking a block makes it the main thing", async () => {
    const user = userEvent.setup();
    const page = await openPage("wireframe");
    await user.click(page.stage.getByRole("button", { name: "Make the trend chart the main thing" }));
    expect(page.prompt()).toContain("Make the trend chart the main thing on the screen.");
    expect(page.stage.getByTestId("wireframe-chart")).toHaveAttribute("aria-pressed", "true");
  });

  it("bento grid: clicking a tile resizes it and the verdict counts the holes", async () => {
    const user = userEvent.setup();
    const page = await openPage("bento-grid");
    expect(page.stage.getByTestId("verdict")).toHaveAttribute("data-ok", "true");
    await user.click(page.stage.getByRole("button", { name: /^Steps, 1 by 1/ }));
    expect(page.stage.getByTestId("bento-tile-Steps")).toHaveAttribute("data-size", "2x1");
    expect(page.prompt()).toContain("one 2x2, two 1x2, two 2x1 and one 1x1 tiles");
    expect(page.stage.getByTestId("verdict")).toHaveTextContent("3 empty cells break the block");
  });

  it("nine-patch: arrow keys on the handle resize the panel, and stop at its limits", async () => {
    const page = await openPage("nine-patch");
    press(page.stage.getByTestId("ninepatch-handle"), "ArrowRight");
    press(page.stage.getByTestId("ninepatch-handle"), "ArrowDown", { shiftKey: true });
    expect(page.prompt()).toContain("resizes to 244px by 80px");
    for (let i = 0; i < 30; i++) press(page.stage.getByTestId("ninepatch-handle"), "ArrowLeft", { shiftKey: true });
    expect(page.prompt()).toContain("resizes to 100px by 80px");
  });

  it("terminal: a typed command restyles it, and a wrong one says so", async () => {
    const user = userEvent.setup();
    const page = await openPage("rice-the-design");
    const line = page.stage.getByLabelText("Terminal command");
    await user.type(line, "accent #f472b6{Enter}");
    expect(page.prompt()).toContain("#f472b6 accent");
    await user.type(line, "theme ink{Enter}");
    expect(page.panel.getByRole("radio", { name: "Ink" })).toBeChecked();
    await user.type(line, "make it pop{Enter}");
    const log = page.stage.getByRole("log");
    expect(log).toHaveTextContent("make: command not found. Try help.");
    await user.type(line, "clear{Enter}");
    expect(log).toBeEmptyDOMElement();
  });

  it("isometric: without WebGL it says so and keeps its controls", async () => {
    const page = await openPage("isometric");
    expect(page.stage.getByRole("status")).toHaveTextContent("This demo needs WebGL");
    expect(page.panel.getByRole("slider", { name: "Floor height" })).toBeInTheDocument();
  });

  it("low poly: a browser with only the first WebGL gets that message too, not a broken picture", async () => {
    const older = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockImplementation(((kind: string) => (kind === "webgl2" ? null : { getExtension: () => null })) as never);
    try {
      const page = await openPage("low-poly");
      expect(page.stage.getByRole("status")).toHaveTextContent("This demo needs WebGL 2");
    } finally {
      older.mockRestore();
    }
  });

  it("gives back the graphics context it made only to ask for WebGL 2", () => {
    const loseContext = vi.fn();
    const asked = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockImplementation((() => ({ getExtension: () => ({ loseContext }) })) as never);
    try {
      expect(detectWebGL()).toBe(true);
      expect(loseContext).toHaveBeenCalledTimes(1);
    } finally {
      asked.mockRestore();
    }
  });

  it("easing: arrow keys on a handle bend the curve", async () => {
    const page = await openPage("easing-curve");
    press(page.stage.getByTestId("easing-handle-1"), "ArrowDown", { shiftKey: true });
    expect(page.prompt()).toContain("an anticipating easing curve, cubic-bezier(0.00, -0.20, 0.58, 1.00)");
    expect(page.stage.getByText(/It backs up a little/)).toBeInTheDocument();
  });
});

describe("stages with their own state", () => {
  it("shader: shows the code of the shaders in use, and copies it", async () => {
    const user = userEvent.setup();
    const page = await openPage("shader");
    const code = () => page.stage.getByTestId("shader-code").textContent;
    await user.click(page.stage.getByRole("button", { name: "Shader code" }));
    expect(code()).toBe(phong.fragmentShader.trim());
    await user.click(page.panel.getByRole("radio", { name: "Toon" }));
    expect(code()).toBe(toon.fragmentShader.trim());

    await user.click(page.stage.getByRole("radio", { name: "Ground" }));
    await user.click(page.stage.getByRole("radio", { name: "Vertex" }));
    expect(code()).toBe(fbm.vertexShader.trim());
    await user.click(page.stage.getByRole("button", { name: "Copy code" }));
    expect(await navigator.clipboard.readText()).toBe(fbm.vertexShader.trim());
    expect(page.stage.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("specular occlusion: words and code follow the treatment, the roughness and the strength", async () => {
    const user = userEvent.setup();
    const page = await openPage("specular-occlusion");
    const says = (words: RegExp) => expect(page.stage.getByText(words)).toBeInTheDocument();
    says(/Ambient: every groove turns dull, even the round floor in the middle/);
    says(/turned 60° away from you/);
    await user.click(page.panel.getByRole("radio", { name: "Light leak" }));
    says(/At 0% strength nothing is blocked/);
    expect(page.prompt()).toContain("Keep specular occlusion off");
    press(page.panel.getByRole("slider", { name: "Strength" }), "End");
    await user.click(page.panel.getByRole("radio", { name: "Specular" }));
    press(page.panel.getByRole("slider", { name: "Roughness" }), "End");
    says(/matches the plain multiply/);
    press(page.panel.getByRole("slider", { name: "Strength" }), "Home");
    says(/At 0% strength nothing is blocked/);

    await user.click(page.stage.getByRole("button", { name: "Shader code" }));
    expect(page.stage.getByTestId("shader-code").textContent).toBe(occludedMetal.fragmentShader.trim());
  });

  it("affordance: finds all three actions and counts the clicks that did nothing", async () => {
    const user = userEvent.setup();
    const page = await openPage("affordance");
    await user.click(page.panel.getByRole("radio", { name: "Hidden" }));
    expect(page.stage.getByText(/an affordance without a signifier/)).toBeInTheDocument();
    await user.click(page.stage.getByText("Due on Friday"));
    await user.click(page.stage.getByTestId("affordance-save"));
    expect(page.stage.getByRole("status")).toHaveTextContent("found 1 of 3. Clicks that did nothing: 1.");
    press(page.stage.getByTestId("affordance-chip"), "ArrowRight");
    await user.type(page.stage.getByLabelText("Note"), "!");
    expect(page.stage.getByTestId("verdict")).toHaveTextContent("You found all 3 actions, with 1 click");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(page.stage.getByRole("status")).toHaveTextContent("found 0 of 3");
  });

  it("spatial flow: goes forward and back, and focus moves with the layer", async () => {
    const user = userEvent.setup();
    const page = await openPage("spatial-flow");
    await user.click(page.stage.getByRole("button", { name: "Edit" }));
    expect(page.stage.getByRole("group", { name: "Edit: Dunes" })).toHaveFocus();
    expect(page.stage.getByRole("button", { name: "Forward" })).toHaveAttribute("aria-disabled", "true");
    await user.click(page.stage.getByRole("button", { name: "Back to Browse" }));
    expect(page.stage.getByRole("group", { name: "Browse" })).toHaveFocus();
    await user.click(page.stage.getByRole("button", { name: "Open Lake" }));
    expect(page.stage.getByRole("group", { name: "Detail: Lake" })).toHaveFocus();
    expect(page.stage.getByTestId("verdict")).toHaveTextContent("You are on Detail.");
  });

  it("sandbox: only Publish changes the live site, and Discard brings the draft back", async () => {
    const user = userEvent.setup();
    const page = await openPage("sandbox");
    const live = () => page.stage.getByTestId("sandbox-live");
    const draft = () => page.stage.getByTestId("sandbox-draft");
    await user.click(page.panel.getByRole("radio", { name: "Risky idea" }));
    expect(draft()).toHaveTextContent("BUY!!!");
    expect(live()).toHaveTextContent("Buy now");

    await user.click(page.stage.getByRole("button", { name: "Discard changes" }));
    expect(draft()).toHaveTextContent("Buy now");
    expect(page.prompt()).toContain("text “Buy now”");

    await user.click(page.panel.getByRole("radio", { name: "Risky idea" }));
    await user.click(page.stage.getByRole("button", { name: "Publish" }));
    expect(live()).toHaveTextContent("BUY!!!");
    expect(page.stage.getByRole("button", { name: "Publish" })).toHaveFocus();
  });

  it("sandbox: without the wall, every edit reaches the live site at once", async () => {
    const user = userEvent.setup();
    const page = await openPage("sandbox");
    await user.click(page.panel.getByRole("switch", { name: "Isolated" }));
    await user.click(page.panel.getByRole("radio", { name: "Friendly pill" }));
    expect(page.stage.getByTestId("sandbox-live")).toHaveTextContent("Get yours");
    expect(page.stage.getByTestId("verdict")).toHaveTextContent("seen 1 unfinished version");
    expect(page.prompt()).toContain("Apply every edit straight to the live version");
  });

  it("glass: arrow keys move the pane", async () => {
    const page = await openPage("glassmorphism");
    const pane = page.stage.getByTestId("glass-pane");
    expect(pane).toHaveStyle({ left: "168px", top: "62px" });
    press(pane, "ArrowLeft", { shiftKey: true });
    expect(pane).toHaveStyle({ left: "136px" });
  });

  it("skeuomorphism: Play latches down, and the knob is a real slider", async () => {
    const user = userEvent.setup();
    const page = await openPage("skeuomorphism");
    const play = page.stage.getByRole("button", { name: "Play" });
    await user.click(play);
    expect(play).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(page.stage.getByRole("slider", { name: "Volume 6" }), { target: { value: "9" } });
    expect(page.stage.getByRole("slider", { name: "Volume 9" })).toBeInTheDocument();
    await user.click(page.stage.getByRole("switch", { name: "Power" }));
    expect(page.stage.getByRole("switch", { name: "Power" })).not.toBeChecked();
  });

  it("easing: Pause and Play swap", async () => {
    const user = userEvent.setup();
    const page = await openPage("easing-curve");
    await user.click(page.stage.getByRole("button", { name: "Pause" }));
    expect(page.stage.getByRole("button", { name: "Play" })).toHaveFocus();
  });
});
