import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { openPage } from "@/test/openPage";

const files = import.meta.glob<string>("/src/terms/*/illustration.html", { query: "?raw", import: "default", eager: true });

const tab = (name: string) => screen.getByRole("tab", { name });
const button = (name: string) => screen.queryByRole("button", { name });

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("a page with a drawing", () => {
  it("opens with the real example, and has the drawing in a tab beside it", async () => {
    const user = userEvent.setup();
    await openPage("hitstop");
    expect(within(screen.getByRole("tablist", { name: "Ways to show it" })).getAllByRole("tab")).toHaveLength(2);
    expect(tab("Real example")).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByTitle("Illustration")).not.toBeInTheDocument();

    await user.click(tab("Illustration"));
    expect(await screen.findByTitle("Illustration")).toHaveAttribute("srcdoc", expect.stringContaining("<title>Hitstop"));
    expect(screen.queryByTestId("stage")).not.toBeInTheDocument();
    // The settings steer the example only.
    expect([button("Shuffle"), button("Reset"), screen.queryByTestId("panel")]).toEqual([null, null, null]);

    await user.click(tab("Real example"));
    expect(await within(screen.getByTestId("stage")).findByRole("button", { name: "Heavy hit" })).toBeInTheDocument();
    expect(button("Reset")).toBeInTheDocument();
  });

  it("keeps the settings of the example while the drawing is open", async () => {
    const user = userEvent.setup();
    const page = await openPage("information-scent");
    await user.click(page.panel.getByRole("radio", { name: "Too funny" }));
    const prompt = page.prompt();
    await user.click(tab("Illustration"));
    await screen.findByTitle("Illustration");
    await user.click(tab("Real example"));
    expect(page.prompt()).toBe(prompt);
    expect(await within(screen.getByTestId("stage")).findByRole("button", { name: /^Second thoughts/ })).toBeInTheDocument();
  });

  it("changes tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    await openPage("impact-frame");
    tab("Real example").focus();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(tab("Illustration")).toHaveFocus();
    expect(await screen.findByTitle("Illustration")).toBeInTheDocument();
  });

  it("draws in the theme that the app is in", async () => {
    const user = userEvent.setup();
    await openPage("perceived-latency");
    await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    await user.click(tab("Illustration"));
    const text = (await screen.findByTitle("Illustration")).getAttribute("srcdoc")!;
    expect(/<html[^>]*>/.exec(text)?.[0]).toBe('<html data-theme="dark" lang="en">');
  });
});

it("has no tabs on a page without a drawing", async () => {
  await openPage("wireframe");
  expect(screen.queryByRole("tablist", { name: "Ways to show it" })).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Try it" })).toBeInTheDocument();
});

describe("the drawings", () => {
  it("each belong to a page", () => {
    const pages = listSpecimens().filter(({ illustration }) => illustration);
    expect(pages.map(({ id }) => `/src/terms/${id}/illustration.html`).sort()).toEqual(Object.keys(files).sort());
  });

  it.each(Object.entries(files))("%s takes the theme and the fonts of the app", (_, text) => {
    expect(text.split('<html lang="en">')).toHaveLength(2);
    expect(text.split("</head>")).toHaveLength(2);
    expect(text).toContain('[data-theme="dark"]');
    expect(text).toContain('[data-theme="light"]');
    expect(text).toContain("prefers-reduced-motion");
  });
});
