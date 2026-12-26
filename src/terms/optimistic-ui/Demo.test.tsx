import { fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { openPage } from "@/test/openPage";

afterEach(() => vi.restoreAllMocks());

it("draws a server that says no at once without a complaint from React", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const user = userEvent.setup();
  const page = await openPage("optimistic-ui");
  await user.click(page.panel.getByRole("radio", { name: "Flaky" }));
  fireEvent.change(page.panel.getByRole("slider", { name: "Server answers after" }), { target: { value: "0" } });
  expect(page.stage.getByText("Server says no at 0.0 s")).toBeInTheDocument();
  expect(errors).not.toHaveBeenCalled();
});

it("keeps the chart of a press that is on its way when the settings change", async () => {
  const user = userEvent.setup();
  const page = await openPage("optimistic-ui");
  await user.click(page.panel.getByRole("radio", { name: "Slow network" }));
  await user.click(page.stage.getAllByRole("checkbox", { name: "Rename folder" })[1]);
  await user.click(page.panel.getByRole("radio", { name: "Flaky" }));
  expect(page.stage.getByText("Server says yes at 2.5 s")).toBeInTheDocument();
  expect(await page.stage.findByText("Server says no at 1.2 s", {}, { timeout: 4000 })).toBeInTheDocument();
});
