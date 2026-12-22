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
  it("renders the wireframe specimen and plate number", async () => {
    renderAt("/t/wireframe");
    expect(await screen.findByRole("heading", { name: "Wireframe" })).toBeInTheDocument();
    expect(screen.getAllByText("FG-01").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Copy prompt" })).toBeInTheDocument();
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
    const related = await screen.findByRole("button", { name: "FG-02 Visual Hierarchy" });
    await user.click(related);
    expect(await screen.findByRole("heading", { name: "Visual Hierarchy" })).toBeInTheDocument();
  });
});
