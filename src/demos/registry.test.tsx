import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "@/App";
import { demoModules } from "@/demos/registry";

const file = vi.hoisted(() => ({ missing: true, asked: 0 }));

vi.mock("@/terms/wireframe/Demo", () => {
  file.asked += 1;
  if (file.missing) throw new TypeError("Failed to fetch dynamically imported module");
  return { default: () => <p>The wireframe is drawn.</p> };
});

// The bento demo never arrives. With hold set, a request stays open until fail is called.
const bento = { asked: 0, hold: false, fail: () => {} };
const lost = () => new TypeError("Failed to fetch dynamically imported module: /assets/bento-grid-demo.js");

beforeEach(() => {
  Object.assign(bento, { asked: 0, hold: false });
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(demoModules, "bento").mockImplementation(() => {
    bento.asked += 1;
    if (!bento.hold) return Promise.reject(lost());
    return new Promise((_, reject) => {
      bento.fail = () => reject(lost());
    });
  });
});
afterEach(() => vi.restoreAllMocks());

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return screen.getByTestId("stage");
}

it("asks for a demo's code again after it did not load", async () => {
  const user = userEvent.setup();
  const stage = open("/t/wireframe");
  const alert = within(await within(stage).findByRole("alert"));
  expect(alert.getByText("This demo didn’t load")).toBeInTheDocument();
  expect(alert.getByText(/^Its code could not be loaded\..* reload the page\.$/)).toBeInTheDocument();
  expect(file.asked).toBe(1);

  const reset = screen.getByRole("button", { name: "Reset" });
  await user.click(reset);
  await waitFor(() => expect(file.asked).toBe(2));
  await within(stage).findByRole("alert");
  expect(reset).toHaveFocus();

  await user.click(within(stage).getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(file.asked).toBe(3));
  expect(await within(stage).findByRole("button", { name: "Try again" })).toHaveFocus();

  file.missing = false;
  await user.click(within(stage).getByRole("button", { name: "Try again" }));
  expect(await within(stage).findByText("The wireframe is drawn.")).toBeInTheDocument();
  expect(file.asked).toBe(4);
  expect(stage).toHaveFocus();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("says why a demo did not load, and asks again when you come back to its page", async () => {
  const user = userEvent.setup();
  const stage = open("/t/bento-grid");
  const alert = within(await within(stage).findByRole("alert"));
  expect(alert.getByText("Failed to fetch dynamically imported module: /assets/bento-grid-demo.js")).toBeInTheDocument();
  expect(bento.asked).toBe(1);

  const menu = within(screen.getByRole("navigation", { name: "Specimen list" }));
  await user.click(menu.getByRole("link", { name: /^Sandbox/ }));
  expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
  await user.click(menu.getByRole("link", { name: /^Bento Grid/ }));
  expect(await within(screen.getByTestId("stage")).findByRole("alert")).toBeInTheDocument();
  expect(bento.asked).toBe(2);
});

it("leaves the keyboard alone when another try fails after you have moved on", async () => {
  const user = userEvent.setup();
  const stage = open("/t/bento-grid");
  await within(stage).findByRole("alert");

  bento.hold = true;
  await user.click(within(stage).getByRole("button", { name: "Try again" }));
  expect(await within(stage).findByText("Loading the demo…")).toBeInTheDocument();
  const search = screen.getByRole("textbox", { name: "Search specimens" });
  await user.type(search, "gl");
  bento.fail();
  await within(stage).findByRole("alert");
  await user.keyboard("ass shader");
  expect(search).toHaveFocus();
  expect(search).toHaveValue("glass shader");
  expect(bento.asked).toBe(2);
});
