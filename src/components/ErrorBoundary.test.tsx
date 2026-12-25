import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ErrorNotice } from "@/components/ErrorNotice";
import { reloadPage } from "@/lib/reloadPage";

vi.mock("@/lib/reloadPage");

beforeEach(() => {
  vi.clearAllMocks();
  // React reports every error a boundary catches, and that is the point of these tests.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

interface Fault {
  current: unknown;
}

const broken = (): Fault => ({ current: new Error("It broke.") });

function Fragile({ fault }: { fault: Fault }) {
  if (fault.current) throw fault.current;
  return (
    <>
      <p>It works.</p>
      <button type="button">Inside</button>
    </>
  );
}

// Stands in for a reader who moves on just as a message is about to show.
function Leaves() {
  useLayoutEffect(() => screen.getByRole("button", { name: "Elsewhere" }).focus(), []);
  return null;
}

// What a browser answers after a mouse click: the focus is there, and no ring shows it.
function withoutRing() {
  const { matches } = Element.prototype;
  return vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector) {
    return selector !== ":focus-visible" && matches.call(this, selector);
  });
}

// A window that is not the one in front shows a ring on nothing, whoever is reading.
function inBackground() {
  const away = vi.spyOn(document, "hasFocus").mockReturnValue(false);
  const ring = withoutRing();
  return { away, ring };
}

interface PartProps {
  fault: Fault;
  resetKey?: number;
  before?: ReactNode;
}

function Part({ fault, resetKey = 0, before }: PartProps) {
  const home = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={home} tabIndex={-1} data-testid="home">
        <ErrorBoundary
          resetKey={resetKey}
          fallback={({ error, retry }) => (
            <>
              {before}
              <ErrorNotice
                title="This part stopped working"
                detail="The rest is fine."
                error={error}
                onRetry={retry}
                home={home}
              />
            </>
          )}
        >
          <Fragile fault={fault} />
        </ErrorBoundary>
      </div>
      <button type="button">Elsewhere</button>
    </>
  );
}

it("says what failed and what still works, and draws it again on request", async () => {
  const user = userEvent.setup();
  const fault = broken();
  render(<Part fault={fault} />);
  const alert = within(screen.getByRole("alert"));
  expect(alert.getByText("This part stopped working")).toBeInTheDocument();
  expect(alert.getByText("The rest is fine.")).toBeInTheDocument();
  expect(alert.getByText("It broke.")).toBeInTheDocument();
  // A message that shows up by itself leaves the keyboard where it was.
  expect(document.body).toHaveFocus();

  fault.current = null;
  await user.click(alert.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("It works.")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  // The button is gone, so the focus waits where the message was.
  expect(screen.getByTestId("home")).toHaveFocus();
});

it("hands the keyboard to the message when another try fails too", async () => {
  const user = userEvent.setup();
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();

  // A reset comes from a control somewhere else, and the keyboard stays with that control.
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  await user.click(elsewhere);
  rerender(<Part fault={fault} resetKey={1} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(elsewhere).toHaveFocus();
});

it("keeps the keyboard in the part when the control in use goes away with what failed", async () => {
  const user = userEvent.setup();
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  await user.click(screen.getByRole("button", { name: "Inside" }));

  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
});

it("leaves the keyboard alone when it moved on while the message was on its way", async () => {
  const user = userEvent.setup();
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  await user.click(screen.getByRole("button", { name: "Inside" }));

  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} before={<Leaves />} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
});

it("leaves the keyboard alone once it is in use somewhere else", async () => {
  const user = userEvent.setup();
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  fault.current = null;
  await user.click(screen.getByRole("button", { name: "Try again" }));
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  await user.click(elsewhere);

  // The try looked fine and the reader has moved on. Then it fails after all.
  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByText("It broke later.")).toBeInTheDocument();
  expect(elsewhere).toHaveFocus();
});

it("leaves the keyboard alone when the part fails by itself, with the keyboard nowhere", () => {
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(document.body).toHaveFocus();
});

it("leaves the keyboard alone when Try again is pressed without it", () => {
  const fault = broken();
  render(<Part fault={fault} />);
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  elsewhere.focus();
  fault.current = null;
  // Safari leaves the focus where it was when a button is clicked.
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("It works.")).toBeInTheDocument();
  expect(elsewhere).toHaveFocus();
});

it.each([
  ["above the window", -400],
  ["below the window", window.innerHeight + 400],
  ["cut off by the top of the window", -4],
  ["cut off by the bottom of the window", window.innerHeight - 24],
])("does not reach for a button that is %s", async (_, top) => {
  const user = userEvent.setup();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 80, 28));
  render(<Part fault={broken()} />);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByTestId("home")).toHaveFocus();
});

it.each([
  ["top", 0],
  ["bottom", window.innerHeight - 28],
])("reaches for a button that touches the %s of the window", async (_, top) => {
  const user = userEvent.setup();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 80, 28));
  render(<Part fault={broken()} />);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
});

it("reaches for the button once, and not again when the message is drawn again", async () => {
  const user = userEvent.setup();
  const box = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");
  box.mockReturnValue(new DOMRect(0, window.innerHeight + 400, 80, 28));
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByTestId("home")).toHaveFocus();

  // The reader scrolls the button into the window and reads on. Then the page draws itself again,
  // and the window, which was in front all along, is told that it has the focus.
  box.mockReturnValue(new DOMRect(0, 100, 80, 28));
  rerender(<Part fault={fault} />);
  fireEvent.focus(window);
  expect(screen.getByTestId("home")).toHaveFocus();
});

it("does not reach for the button on a later draw, when the message came up with the keyboard nowhere", () => {
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  expect(document.body).toHaveFocus();

  // A click on the message's text puts the focus on the part. Then the page draws itself again.
  screen.getByTestId("home").focus();
  rerender(<Part fault={fault} />);
  expect(screen.getByTestId("home")).toHaveFocus();
});

it.each([
  ["the part itself", () => screen.getByTestId("home")],
  ["a control in it", () => screen.getByRole("button", { name: "Inside" })],
])("leaves Space to scroll when a mouse click put the focus on %s", (_, clicked) => {
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  clicked().focus();
  withoutRing();

  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByTestId("home")).toHaveFocus();
});

it.each([
  ["the keyboard", true, "Try again"],
  ["the mouse", false, null],
])("asks again when the window is back, for a reader who uses %s", async (_, keyboard, button) => {
  const user = userEvent.setup();
  render(<Part fault={broken()} />);
  const { away, ring } = inBackground();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByTestId("home")).toHaveFocus();

  away.mockRestore();
  if (keyboard) ring.mockRestore();
  fireEvent.focus(window);
  expect(button ? screen.getByRole("button", { name: button }) : screen.getByTestId("home")).toHaveFocus();
});

it("asks once when the window is back, and not again the next time", async () => {
  const user = userEvent.setup();
  render(<Part fault={broken()} />);
  const { away, ring } = inBackground();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  away.mockRestore();
  ring.mockRestore();
  fireEvent.focus(window);
  const again = screen.getByRole("button", { name: "Try again" });
  expect(again).toHaveFocus();

  // The reader clicks on plain text and reads on. Later the window gets the focus a second time.
  again.blur();
  fireEvent.focus(window);
  expect(document.body).toHaveFocus();
});

it("leaves Space to scroll when the window is back and the message came up with the keyboard nowhere", () => {
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  const { away, ring } = inBackground();
  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();

  away.mockRestore();
  ring.mockRestore();
  fireEvent.focus(window);
  expect(document.body).toHaveFocus();
});

it("leaves the keyboard where it was in use before the window went away", () => {
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  elsewhere.focus();
  const { away, ring } = inBackground();
  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();

  away.mockRestore();
  ring.mockRestore();
  fireEvent.focus(window);
  expect(elsewhere).toHaveFocus();
});

it("leaves the keyboard alone when it moved on before the window is back", async () => {
  const user = userEvent.setup();
  render(<Part fault={broken()} />);
  const { away, ring } = inBackground();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByTestId("home")).toHaveFocus();
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  elsewhere.focus();

  away.mockRestore();
  ring.mockRestore();
  fireEvent.focus(window);
  expect(elsewhere).toHaveFocus();
});

it("stops waiting for the window when the message goes away", async () => {
  const user = userEvent.setup();
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  const { away, ring } = inBackground();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  fault.current = null;
  rerender(<Part fault={fault} resetKey={1} />);
  expect(screen.getByText("It works.")).toBeInTheDocument();

  away.mockRestore();
  ring.mockRestore();
  const focus = vi.spyOn(HTMLElement.prototype, "focus");
  fireEvent.focus(window);
  expect(focus).not.toHaveBeenCalled();
});

it.each([
  ["in sight", 100],
  ["out of sight", window.innerHeight + 400],
])("moves the keyboard without scrolling the page, with the button %s", (_, top) => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 80, 28));
  render(<Part fault={broken()} />);
  screen.getByRole("button", { name: "Try again" }).focus();
  const focus = vi.spyOn(HTMLElement.prototype, "focus");
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(focus.mock.calls.length).toBeGreaterThan(1);
  for (const [options] of focus.mock.calls) expect(options).toEqual({ preventScroll: true });
});

it("keeps the keyboard beside a button out of sight when the control in use goes away", async () => {
  const user = userEvent.setup();
  const fault: Fault = { current: null };
  const { rerender } = render(<Part fault={fault} />);
  await user.click(screen.getByRole("button", { name: "Inside" }));

  const below = new DOMRect(0, window.innerHeight + 400, 80, 28);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(below);
  fault.current = new Error("It broke later.");
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  expect(screen.getByTestId("home")).toHaveFocus();
});

it("draws it again when its reset key changes, also to a value it has had before", () => {
  const fault = broken();
  const { rerender } = render(<Part fault={fault} />);
  fault.current = null;
  rerender(<Part fault={fault} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  rerender(<Part fault={fault} resetKey={1} />);
  expect(screen.getByText("It works.")).toBeInTheDocument();

  fault.current = new Error("It broke again.");
  rerender(<Part fault={fault} resetKey={1} />);
  expect(screen.getByRole("alert")).toBeInTheDocument();
  fault.current = null;
  rerender(<Part fault={fault} resetKey={0} />);
  expect(screen.getByText("It works.")).toBeInTheDocument();
});

it("shows what was thrown when that is no error object", () => {
  render(<Part fault={{ current: "Just a string." }} />);
  expect(within(screen.getByRole("alert")).getByText("Just a string.")).toBeInTheDocument();
});

it("reloads the page on request", async () => {
  const user = userEvent.setup();
  render(<Part fault={broken()} />);
  await user.click(screen.getByRole("button", { name: "Reload the page" }));
  expect(reloadPage).toHaveBeenCalledTimes(1);
});
