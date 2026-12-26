import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate, type NavigateFunction } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "@/App";

const faults = vi.hoisted(() => ({ demo: false, prompt: false }));

vi.mock("@/terms/wireframe/Demo", () => ({
  default: () => {
    if (faults.demo) throw new Error("The wireframe fell over.");
    return <p>The wireframe is drawn.</p>;
  },
}));

vi.mock("@/components/PromptRecipeCard", async (original) => {
  const real = await original<typeof import("@/components/PromptRecipeCard")>();
  return {
    ...real,
    PromptRecipeCard: (props: Parameters<typeof real.PromptRecipeCard>[0]) => {
      if (faults.prompt) throw new Error("The prompt fell over.");
      return <real.PromptRecipeCard {...props} />;
    },
  };
});

let go: NavigateFunction;

function Go() {
  go = useNavigate();
  return null;
}

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Go />
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  Object.assign(faults, { demo: false, prompt: false });
  // React reports every error a boundary catches, and that is the point of these tests.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

it("keeps the page when a demo fails, and lets you move on", async () => {
  const user = userEvent.setup();
  faults.demo = true;
  open("/t/wireframe");
  const alert = within(await within(screen.getByTestId("stage")).findByRole("alert"));
  expect(alert.getByText("This demo stopped working")).toBeInTheDocument();
  expect(alert.getByText(/^It ran into an error, so the picture can’t be drawn\./)).toBeInTheDocument();
  expect(alert.getByText("The wireframe fell over.")).toBeInTheDocument();
  expect(screen.getByTestId("prompt")).not.toBeEmptyDOMElement();

  await user.click(screen.getByRole("link", { name: /^Sandbox/ }));
  expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("draws a failed demo again on Reset", async () => {
  const user = userEvent.setup();
  faults.demo = true;
  open("/t/wireframe");
  expect(await screen.findByRole("alert")).toBeInTheDocument();

  faults.demo = false;
  await user.click(screen.getByRole("button", { name: "Reset" }));
  expect(await screen.findByText("The wireframe is drawn.")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("moves the keyboard to the demo that a retry brought back", async () => {
  const user = userEvent.setup();
  faults.demo = true;
  open("/t/wireframe");
  const retry = await screen.findByRole("button", { name: "Try again" });

  faults.demo = false;
  await user.click(retry);
  expect(await screen.findByText("The wireframe is drawn.")).toBeInTheDocument();
  expect(screen.getByTestId("stage")).toHaveFocus();
});

it("leaves the keyboard on the control in use when the demo fails later", async () => {
  const user = userEvent.setup();
  faults.demo = true;
  open("/t/wireframe");
  const retry = await screen.findByRole("button", { name: "Try again" });
  faults.demo = false;
  await user.click(retry);
  expect(await screen.findByText("The wireframe is drawn.")).toBeInTheDocument();

  faults.demo = true;
  const shuffle = screen.getByRole("button", { name: "Shuffle" });
  await user.click(shuffle);
  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(shuffle).toHaveFocus();
});

it("says so when a page fails outside its demo, and a new address clears it", async () => {
  faults.prompt = true;
  open("/t/sandbox");
  const alert = within(await screen.findByRole("alert"));
  expect(alert.getByText("FieldGuide stopped working")).toBeInTheDocument();
  expect(alert.getByText("This page ran into an error and can’t be shown.")).toBeInTheDocument();
  expect(alert.getByText("The prompt fell over.")).toBeInTheDocument();

  faults.prompt = false;
  await act(() => go("/t/wireframe"));
  expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("draws a failed page again on request", async () => {
  const user = userEvent.setup();
  faults.prompt = true;
  open("/t/sandbox");
  const retry = await screen.findByRole("button", { name: "Try again" });

  faults.prompt = false;
  await user.click(retry);
  expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  // The button went away with the message, so the focus moves to the page that is back.
  expect(screen.getByRole("main")).toHaveFocus();

  // That happens once. From then on the keyboard stays on the link that opens a page.
  const menu = within(screen.getByRole("navigation", { name: "Specimen list" }));
  const link = menu.getByRole("link", { name: /^Wireframe/ });
  await user.click(link);
  expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
  expect(link).toHaveFocus();
});

it("moves the keyboard nowhere after a page that would not draw again", async () => {
  const user = userEvent.setup();
  faults.prompt = true;
  open("/t/sandbox");
  await user.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByRole("alert")).toBeInTheDocument();

  faults.prompt = false;
  await act(() => go("/t/wireframe"));
  expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
  expect(document.body).toHaveFocus();
});
