import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "@/App";
import { ErrorBoundary } from "@/components/ErrorBoundary";

vi.mock("@/demos/WireframeDemo", () => ({
  default: () => {
    throw new Error("The wireframe fell over.");
  },
}));

// React reports every error a boundary catches, and that is the point of these tests.
beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => undefined));
afterEach(() => vi.restoreAllMocks());

function Fragile({ broken }: { broken: { current: boolean } }) {
  if (broken.current) throw new Error("It broke.");
  return <p>It works.</p>;
}

function renderFragile(broken: { current: boolean }, resetKey = 0) {
  return (
    <ErrorBoundary title="This part stopped working" detail="The rest is fine." resetKey={resetKey}>
      <Fragile broken={broken} />
    </ErrorBoundary>
  );
}

it("says what failed, and draws it again on request", async () => {
  const user = userEvent.setup();
  const broken = { current: true };
  render(renderFragile(broken));
  const alert = within(screen.getByRole("alert"));
  expect(alert.getByText("This part stopped working")).toBeInTheDocument();
  expect(alert.getByText("It broke.")).toBeInTheDocument();
  expect(alert.getByRole("button", { name: "Reload the page" })).toBeInTheDocument();

  await user.click(alert.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("alert")).toBeInTheDocument();

  broken.current = false;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("It works.")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("draws it again when its reset key changes", () => {
  const broken = { current: true };
  const { rerender } = render(renderFragile(broken));
  broken.current = false;
  rerender(renderFragile(broken));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  rerender(renderFragile(broken, 1));
  expect(screen.getByText("It works.")).toBeInTheDocument();
});

it("keeps the page when a demo fails, and lets you move on", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={["/t/wireframe"]}>
      <App />
    </MemoryRouter>,
  );
  const alert = within(await screen.findByRole("alert"));
  expect(alert.getByText("This demo stopped working")).toBeInTheDocument();
  expect(alert.getByText("The wireframe fell over.")).toBeInTheDocument();
  expect(within(screen.getByTestId("stage")).getByRole("alert")).toBeInTheDocument();
  expect(screen.getByTestId("prompt")).not.toBeEmptyDOMElement();
  expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: /^Sandbox/ }));
  expect(await screen.findByRole("heading", { name: "Sandbox" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
