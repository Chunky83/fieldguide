import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "@/App";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("FieldGuide shell", () => {
  it("renders the wireframe specimen and prompt copy", async () => {
    renderAt("/t/wireframe");
    expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "FieldGuide" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy prompt" })).toBeInTheDocument();
    expect(screen.queryByText("FG-01")).not.toBeInTheDocument();
  });

  it("filters the specimen list by search", async () => {
    const user = userEvent.setup();
    renderAt("/t/wireframe");
    await user.type(screen.getByLabelText("Search specimens"), "skybox");
    expect(await screen.findByRole("button", { name: /Cubemap Skybox/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Nine-patch/ })).not.toBeInTheDocument();
  });

  it("explains an unknown specimen slug", async () => {
    renderAt("/t/does-not-exist");
    expect(await screen.findByText(/No specimen named does-not-exist/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
  });

  it("opens a related specimen from the detail stage", async () => {
    const user = userEvent.setup();
    renderAt("/t/wireframe");
    const related = await screen.findByRole("button", { name: /^Visual Hierarchy$/ });
    await user.click(related);
    expect(await screen.findByRole("heading", { name: "Visual Hierarchy" })).toBeInTheDocument();
  });

  it("names affordance and signifiers on the affordance specimen", async () => {
    renderAt("/t/affordance");
    expect(await screen.findByRole("heading", { name: "Affordance" })).toBeInTheDocument();
    expect(screen.getByText(/An affordance is an action/)).toBeInTheDocument();
    expect(screen.getByText(/Signifiers are the perceivable cues/)).toBeInTheDocument();
    expect(screen.getByText(/Separate affordance from signifiers/)).toBeInTheDocument();
  });
});
