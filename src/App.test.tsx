import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { registry, specimenOrder } from "@/data/terms";
import { CATEGORY_LABELS } from "@/types/fieldguide";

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

  it("says under each name in the menu where the term belongs, and nothing else", () => {
    const { menu } = renderAt("/t/wireframe");
    const said = menu.getAllByRole("link").map((link) => link.textContent);
    const meant = specimenOrder.map((id) => registry[id].name + CATEGORY_LABELS[registry[id].category]);
    expect(said).toEqual(meant);
  });

  it("lists a term's sources under its page, as links that open apart from the app", async () => {
    renderAt("/t/specular-occlusion");
    const block = (await screen.findByRole("heading", { name: "Sources" })).parentElement as HTMLElement;
    const links = within(block).getAllByRole("link");
    const meant = registry["specular-occlusion"].sources.map((source) => source.href);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(meant);
    for (const link of links) expect(link).toHaveAttribute("target", "_blank");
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
    expect(screen.getByRole("main", { name: "Visual Hierarchy" })).toHaveFocus();
  });

  // A link picked with the pointer hands the focus on. Only a browser can tell, so that is tried there.
  it("leaves the focus on a menu link opened by keyboard, which is still there once its page opens", async () => {
    const user = userEvent.setup();
    const { menu } = renderAt("/t/wireframe");
    const link = menu.getByRole("link", { name: /^Sandbox/ });
    link.focus();
    await user.keyboard("{Enter}");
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

  // jsdom lays nothing out and scrolls nothing, so the page is made to scroll in a box by hand.
  function inItsOwnBox() {
    const page = screen.getByRole("main");
    page.style.overflowY = "auto";
    Object.defineProperty(page, "scrollHeight", { value: 900 });
    Object.defineProperty(page, "clientHeight", { value: 400 });
    page.scrollBy = vi.fn();
    page.scrollTo = vi.fn();
    return page;
  }

  it("hands a scroll key to the page while nothing has the focus", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    for (const key of ["PageDown", "PageUp", " ", "ArrowDown", "ArrowUp", "Home", "End"]) {
      page.blur();
      fireEvent.keyDown(document.body, { key });
      expect(page, key).toHaveFocus();
    }
  });

  it.each([
    ["with Ctrl held", { ctrlKey: true }, 900, "auto"],
    ["with the Windows or Command key held", { metaKey: true }, 900, "auto"],
    ["when the page holds no more than it shows", {}, 400, "auto"],
    ["when the page does not scroll by itself", {}, 900, "visible"],
  ])("leaves a scroll key alone %s", (_, held, holds, overflowY) => {
    renderAt("/t/wireframe");
    const page = screen.getByRole("main");
    page.style.overflowY = overflowY;
    Object.defineProperty(page, "scrollHeight", { value: holds });
    Object.defineProperty(page, "clientHeight", { value: 400 });
    fireEvent.keyDown(document.body, { key: "PageDown", ...held });
    expect(document.body).toHaveFocus();
  });

  it("leaves a scroll key alone that something else has already used", () => {
    renderAt("/t/wireframe");
    inItsOwnBox();
    const used = (event: Event) => event.preventDefault();
    document.body.addEventListener("keydown", used);
    fireEvent.keyDown(document.body, { key: "PageDown" });
    document.body.removeEventListener("keydown", used);
    expect(document.body).toHaveFocus();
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

  it("scrolls the page for a key that the control in focus has no use for", () => {
    const { menu } = renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    theme.focus();
    fireEvent.keyDown(theme, { key: "PageDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 350, behavior: "smooth" });
    page.scrollTop = 350;
    fireEvent(page, new Event("scrollend"));
    fireEvent.keyDown(theme, { key: "ArrowUp" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 310, behavior: "smooth" });
    expect(theme).toHaveFocus();

    page.scrollTop = 420;
    fireEvent(page, new Event("scrollend"));
    const link = menu.getByRole("link", { name: /^Sandbox/ });
    link.focus();
    const left = fireEvent.keyDown(link, { key: " ", shiftKey: true });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 70, behavior: "smooth" });
    expect(left).toBe(false);
    expect(link).toHaveFocus();
  });

  it("adds a key to the scroll that is still running, and stops at either end of the page", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    page.scrollTop = 20;
    for (const [key, top] of [
      ["ArrowDown", 60],
      ["ArrowDown", 100],
      ["PageDown", 450],
      ["PageDown", 500],
      ["PageUp", 150],
      ["End", 500],
      ["ArrowUp", 460],
      ["Home", 0],
      ["ArrowDown", 40],
    ] as const) {
      fireEvent.keyDown(theme, { key });
      expect(page.scrollTo, key).toHaveBeenLastCalledWith({ top, behavior: "smooth" });
    }
  });

  it("jumps for a key that is held down, each time from where the last one ended", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    fireEvent.keyDown(theme, { key: "ArrowDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 40, behavior: "smooth" });
    // The first repeat can come while that scroll still runs. It goes on from its goal.
    fireEvent.keyDown(theme, { key: "ArrowDown", repeat: true });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 80, behavior: "instant" });
    page.scrollTop = 80;
    fireEvent.keyDown(theme, { key: "ArrowDown", repeat: true });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 120, behavior: "instant" });
    page.scrollTop = 120;
    fireEvent.keyDown(theme, { key: "PageDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 470, behavior: "smooth" });
  });

  it("remembers no goal for a key that has nowhere to go", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    page.scrollTop = 500;
    fireEvent.keyDown(theme, { key: "End" });
    // Nothing scrolls, so no end of a scroll would ever clear a goal. A move of the focus scrolls next.
    page.scrollTop = 100;
    fireEvent.keyDown(theme, { key: "ArrowDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 140, behavior: "smooth" });
  });

  it.each<[string, (page: HTMLElement) => void]>([
    ["the scroll has ended", (page) => fireEvent(page, new Event("scrollend"))],
    ["a turn of the wheel over the page", (page) => fireEvent.wheel(page.firstElementChild!, { deltaY: 9 })],
    ["a turn of the wheel outside the page", () => fireEvent.wheel(document.body, { deltaY: 9 })],
    ["the pointer took hold of its bar", (page) => fireEvent.pointerDown(page)],
    ["a key inside the page", (page) => fireEvent.keyDown(page, { key: "End" })],
    ["a key with nothing in focus", () => fireEvent.keyDown(document.body, { key: "End" })],
  ])("takes the next key from where the page is after %s", (_, act) => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    fireEvent.keyDown(theme, { key: "PageDown" });
    page.scrollTop = 90;
    act(page);
    fireEvent.keyDown(theme, { key: "ArrowDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 130, behavior: "smooth" });
  });

  it("takes the next key from the top of a page that was just opened", async () => {
    const { menu } = renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const link = menu.getByRole("link", { name: /^Sandbox/ });
    fireEvent.keyDown(link, { key: "PageDown" });
    page.scrollTop = 90;
    fireEvent.click(link);
    expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
    fireEvent.keyDown(link, { key: "ArrowDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 40, behavior: "smooth" });
  });

  it("jumps for a reader who wants less motion", () => {
    const system = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ ...system(query), matches: true }));
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: /^Switch to/ });
    fireEvent.keyDown(theme, { key: "PageDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 350, behavior: "instant" });
    page.scrollTop = 90;
    fireEvent.keyDown(theme, { key: "ArrowDown" });
    expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 130, behavior: "instant" });
  });

  it("jumps in a browser that does not tell when a scroll has ended", () => {
    const tells = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "onscrollend")!;
    Reflect.deleteProperty(HTMLElement.prototype, "onscrollend");
    try {
      renderAt("/t/wireframe");
      const page = inItsOwnBox();
      const theme = screen.getByRole("button", { name: "Switch to dark mode" });
      fireEvent.keyDown(theme, { key: "PageDown" });
      page.scrollTop = 90;
      fireEvent.keyDown(theme, { key: "ArrowDown" });
      expect(page.scrollTo).toHaveBeenLastCalledWith({ top: 130, behavior: "instant" });
    } finally {
      Object.defineProperty(HTMLElement.prototype, "onscrollend", tells);
    }
  });

  it("leaves a key to the control that needs it", () => {
    renderAt("/t/wireframe");
    const page = inItsOwnBox();
    const theme = screen.getByRole("button", { name: "Switch to dark mode" });
    theme.focus();
    expect(fireEvent.keyDown(theme, { key: " " })).toBe(true);
    const search = screen.getByLabelText("Search specimens");
    search.focus();
    for (const key of [" ", "Home", "End", "ArrowDown"]) fireEvent.keyDown(search, { key });
    const all = screen.getByRole("radio", { name: /^All/ });
    all.focus();
    fireEvent.keyDown(all, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "PageDown", ctrlKey: true });
    expect(page.scrollTo).not.toHaveBeenCalled();

    fireEvent.keyDown(search, { key: "PageDown" });
    expect(page.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 350, behavior: "smooth" });
  });

  it("scrolls the page for a turn of the wheel outside it, unless a list there scrolls itself", () => {
    const { menu } = renderAt("/t/wireframe");
    const page = inItsOwnBox();
    fireEvent.wheel(screen.getByRole("heading", { name: "FieldGuide" }), { deltaY: 120 });
    expect(page.scrollBy).toHaveBeenLastCalledWith(0, 120);
    fireEvent.wheel(document.body, { deltaY: -3, deltaMode: 1 });
    expect(page.scrollBy).toHaveBeenLastCalledWith(0, -120);

    fireEvent.wheel(within(page).getByRole("heading", { name: "Wireframe" }), { deltaY: 120 });
    fireEvent.wheel(screen.getByRole("heading", { name: "FieldGuide" }), { deltaY: 120, ctrlKey: true });
    fireEvent.wheel(screen.getByRole("heading", { name: "FieldGuide" }), { deltaY: 120, shiftKey: true });
    const list = menu.getByRole("list");
    list.style.overflowY = "auto";
    Object.defineProperty(list, "scrollHeight", { value: 900 });
    Object.defineProperty(list, "clientHeight", { value: 300 });
    fireEvent.wheel(menu.getByRole("link", { name: /^Sandbox/ }), { deltaY: 120 });
    expect(page.scrollBy).toHaveBeenCalledTimes(2);
  });

  it("leaves the wheel alone where the whole window scrolls", () => {
    renderAt("/t/wireframe");
    const page = screen.getByRole("main");
    page.scrollBy = vi.fn();
    fireEvent.wheel(screen.getByRole("heading", { name: "FieldGuide" }), { deltaY: 120 });
    expect(page.scrollBy).not.toHaveBeenCalled();
  });

  it("opens a new page at its top, and one from Back or Forward where the reader left it", async () => {
    const user = userEvent.setup();
    function History() {
      const navigate = useNavigate();
      return (
        <>
          <button onClick={() => navigate(-1)}>Back</button>
          <button onClick={() => navigate(1)}>Forward</button>
        </>
      );
    }
    render(
      <MemoryRouter initialEntries={["/t/wireframe"]}>
        <App />
        <History />
      </MemoryRouter>,
    );
    const page = screen.getByRole("main");
    const leave = (at: number) => {
      page.scrollTop = at;
      fireEvent.scroll(page);
    };
    leave(300);
    const menu = within(screen.getByRole("navigation", { name: "Specimen list" }));
    await user.click(menu.getByRole("link", { name: /^Sandbox/ }));
    expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
    expect(page.scrollTop).toBe(0);

    leave(120);
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
    expect(page.scrollTop).toBe(300);

    await user.click(screen.getByRole("button", { name: "Forward" }));
    expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
    expect(page.scrollTop).toBe(120);
  });
});
