import { render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "@/App";
import type { SpecimenId } from "@/data/terms";

export async function openPage(id: SpecimenId) {
  render(
    <MemoryRouter initialEntries={[`/t/${id}`]}>
      <App />
    </MemoryRouter>,
  );
  const stage = screen.getByTestId("stage");
  // The first page of a file also loads Three.js, which takes a while on a busy machine.
  await waitFor(
    () => {
      if (within(stage).queryByText("Loading the demo…")) throw new Error(`The ${id} demo never loaded.`);
    },
    { timeout: 10_000 },
  );
  return {
    stage: within(stage),
    panel: within(screen.getByTestId("panel")),
    prompt: () => screen.getByTestId("prompt").textContent ?? "",
  };
}
