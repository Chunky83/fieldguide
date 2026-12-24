import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { CopyButton } from "@/components/CopyButton";

const page = document as { execCommand?: (command: string) => boolean };
let copied: string | null;

// Stands in for the browser's old copy command, which takes what the focused field has selected.
function oldCopy(works: boolean) {
  copied = null;
  page.execCommand = vi.fn(() => {
    const field = document.activeElement as HTMLTextAreaElement;
    if (works) copied = field.value.slice(field.selectionStart, field.selectionEnd);
    return works;
  });
}

function withoutClipboard() {
  const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
  return () => (clipboard ? Object.defineProperty(navigator, "clipboard", clipboard) : undefined);
}

afterEach(() => {
  delete page.execCommand;
  vi.restoreAllMocks();
});

it("copies where the browser has no clipboard, and gives the keyboard back to the button", async () => {
  const user = userEvent.setup();
  const restore = withoutClipboard();
  oldCopy(true);
  render(<CopyButton label="Copy prompt" text={"two\nlines"} />);
  await user.click(screen.getByRole("button", { name: "Copy prompt" }));
  restore();

  expect(copied).toBe("two\nlines");
  const button = screen.getByRole("button", { name: "Copied" });
  expect(button).toHaveFocus();
  expect(document.querySelector("textarea")).toBeNull();
});

it("copies on an iPhone, where select() selects nothing", async () => {
  const user = userEvent.setup();
  const restore = withoutClipboard();
  vi.spyOn(HTMLTextAreaElement.prototype, "select").mockImplementation(() => undefined);
  oldCopy(true);
  render(<CopyButton label="Copy prompt" text="one line" />);
  await user.click(screen.getByRole("button", { name: "Copy prompt" }));
  restore();

  expect(copied).toBe("one line");
});

it("copies the old way when the browser refuses the new one", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  oldCopy(true);
  render(<CopyButton label="Copy prompt" text="one line" />);
  await user.click(screen.getByRole("button", { name: "Copy prompt" }));

  expect(await screen.findByRole("button", { name: "Copied" })).toHaveFocus();
  expect(copied).toBe("one line");
});

it("says so when neither way copies", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
  oldCopy(false);
  render(<CopyButton label="Copy prompt" text="one line" />);
  await user.click(screen.getByRole("button", { name: "Copy prompt" }));

  expect(await screen.findByRole("button", { name: "Copy failed" })).toHaveFocus();
  expect(document.querySelector("textarea")).toBeNull();
});
