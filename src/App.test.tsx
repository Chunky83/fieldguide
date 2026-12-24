import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { registry, specimenOrder } from "@/data/terms";

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return { menu: within(screen.getByRole("navigation", { name: "Specimen list" })) };
}

describe("FieldGuide shell", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the wireframe specimen and prompt copy", async () => {
    renderAt("/t/wireframe");
    expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "FieldGuide" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy prompt" })).toBeInTheDocument();
    expect(document.title).toBe("Wireframe · FieldGuide");
  });

  it("lists every term as a link and marks the open one", () => {
    const { menu } = renderAt("/t/sandbox");
    expect(menu.getAllByRole("link")).toHaveLength(specimenOrder.length);
    expect(menu.getByRole("link", { current: "page" })).toHaveAccessibleName(/^Sandbox/);
  });

  it("filters the specimen list by search", async () => {
    const user = userEvent.setup();
    const { menu } = renderAt("/t/wireframe");
    await user.type(screen.getByLabelText("Search specimens"), "skybox");
    expect(await menu.findByRole("link", { name: /Cubemap Skybox/ })).toBeInTheDocument();
    expect(menu.queryByRole("link", { name: /Nine-patch/ })).not.toBeInTheDocument();
  });

  it("filters by category, and says so when nothing matches", async () => {
    const user = userEvent.setup();
    const { menu } = renderAt("/t/wireframe");
    const motion = specimenOrder.filter((id) => registry[id].category === "motion");
    await user.click(screen.getByRole("radio", { name: `Motion ${motion.length}` }));
    expect(menu.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(
      motion.map((id) => `/t/${id}`),
    );
    await user.type(screen.getByLabelText("Search specimens"), "zzzz");
    expect(menu.getByText(/Nothing matches/)).toBeInTheDocument();
  });

  it("explains an unknown specimen slug", async () => {
    renderAt("/t/does-not-exist");
    expect(await screen.findByText(/No specimen named does-not-exist/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
  });

  it("opens a related term, clears the filters and moves focus to the new page", async () => {
    const user = userEvent.setup();
    const { menu } = renderAt("/t/wireframe");
    await user.type(screen.getByLabelText("Search specimens"), "wireframe");
    const page = within(screen.getByRole("main"));
    await user.click(page.getByRole("link", { name: "Visual Hierarchy" }));
    expect(await screen.findByRole("heading", { name: "Visual Hierarchy" })).toBeInTheDocument();
    expect(screen.getByLabelText("Search specimens")).toHaveValue("");
    expect(menu.getAllByRole("link")).toHaveLength(specimenOrder.length);
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("leaves the focus on a menu link, which is still there once its page opens", async () => {
    const user = userEvent.setup();
    const { menu } = renderAt("/t/wireframe");
    const link = menu.getByRole("link", { name: /^Sandbox/ });
    await user.click(link);
    expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
    expect(link).toHaveFocus();
  });

  it("names affordance and signifiers on the affordance specimen", async () => {
    renderAt("/t/affordance");
    expect(await screen.findByRole("heading", { name: "Affordance" })).toBeInTheDocument();
    expect(screen.getByText(/An affordance is an action/)).toBeInTheDocument();
    expect(screen.getByText(/Signifiers are the perceivable cues/)).toBeInTheDocument();
    expect(screen.getByTestId("prompt")).toHaveTextContent(/Separate affordance from signifiers/);
  });

  it("opens in a browser that blocks site data, and still switches to dark", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    });
    const user = userEvent.setup();
    renderAt("/t/wireframe");
    expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(document.documentElement.dataset.mode).toBe("dark");
  });

  // jsdom lays nothing out, so the page is made to scroll in a box by hand.
  function inItsOwnBox() {
    const page = screen.getByRole("main");
    page.style.overflowY = "auto";
    Object.defineProperty(page, "scrollHeight", { value: 900 });
    Object.defineProperty(page, "clientHeight", { value: 400 });
    return page;
  }

  it("hands a scroll key to the page while nothing has the focus", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    for (const key of ["PageDown", " ", "ArrowDown", "End"]) {
      page.blur();
      fireEvent.keyDown(document.body, { key });
      expect(page).toHaveFocus();
    }
  });

  it("leaves the key alone where it is not the page's to take", () => {
    renderAt("/t/wireframe");
    fireEvent.keyDown(document.body, { key: "PageDown" });
    expect(document.body).toHaveFocus();

    inItsOwnBox();
    fireEvent.keyDown(document.body, { key: "a" });
    fireEvent.keyDown(document.body, { key: "ArrowDown", altKey: true });
    expect(document.body).toHaveFocus();

    const search = screen.getByLabelText("Search specimens");
    search.focus();
    fireEvent.keyDown(search, { key: " " });
    expect(search).toHaveFocus();
  });
});
