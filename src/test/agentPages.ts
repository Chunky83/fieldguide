import { createAgent } from "@ui-sdk/react/agent";
import { expect, it } from "vitest";
import { listSpecimens } from "@/data/catalog";
import { sandboxes } from "@/data/sandboxes";
import { initialValues, promptText, renderPrompt, type Param, type Sandbox } from "@/lib/params";
import { openPage } from "@/test/openPage";
import { otherValues } from "@/test/otherValues";
import type { TermCategory } from "@/types/fieldguide";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

interface Step {
  ref: string;
  action: string;
  args?: unknown[];
}

// One bridge for the whole file: it has no way to be removed.
const agent = createAgent();

// A long page ends with a note about the rest, and a closed section has one about what is in it.
const NOTES = ["more", "closed"];
const look = () => agent.snapshot().filter((entry) => !entry.offPage && !NOTES.includes(entry.component));

async function run(...steps: Step[]) {
  // React's own act holds updates back until it ends, and the agent waits to see them.
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
  const result = await agent.act({ steps });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  expect(result.ok, result.error?.message).toBe(true);
}

function shown(params: [string, Param][]) {
  const entries = look() as { label?: string; actions: string[]; value?: unknown; checked?: unknown }[];
  return params.map(([, { kind, label }]) => {
    const action = kind === "toggle" ? "setChecked" : "setValue";
    const matches = entries.filter((entry) => entry.label === label && entry.actions.includes(action));
    expect(matches, label).toHaveLength(1);
    return [label, kind === "toggle" ? matches[0].checked : matches[0].value];
  });
}

export function testPagesWithAgent(includes: (category: TermCategory) => boolean) {
  const entries = listSpecimens().filter((entry) => includes(entry.category));

  it.each(entries.map((entry) => [entry.id, entry] as const))("%s", async (id, entry) => {
    const definition = sandboxes[id] as unknown as Sandbox;
    const { params, presets = {} } = definition;
    const settings = Object.entries(params).filter(([, param]) => param.kind !== "stage");
    const start = initialValues(params);
    const labels = (values: typeof start) => settings.map(([key, param]) => [param.label, values[key]]);
    const written = (values: typeof start) => promptText(renderPrompt(definition, values));

    const page = await openPage(id);
    // After every step, because Reset draws a failed demo again and would hide the failure.
    const drawn = (when: string) => expect(page.stage.queryByRole("alert"), `the demo failed ${when}`).toBeNull();
    for (const { component, ref, label } of look()) {
      expect(label, `${component} ${ref} has no name`).toBeTruthy();
    }
    expect(shown(settings)).toEqual(labels(start));
    expect(page.prompt()).toBe(entry.prompt.fullPrompt);

    const changed = Object.fromEntries(settings.map(([key, param]) => [key, otherValues(param)[0]]));
    await run(
      ...settings.map(([key, { kind, label }]) => ({
        ref: label,
        action: kind === "toggle" ? "setChecked" : "setValue",
        args: [changed[key]],
      })),
    );
    expect(shown(settings)).toEqual(labels({ ...start, ...changed }));
    expect(page.prompt()).toBe(written({ ...start, ...changed }));
    drawn("with every setting changed");

    await run({ ref: "Reset", action: "press" });
    expect(shown(settings)).toEqual(labels(start));
    expect(page.prompt()).toBe(entry.prompt.fullPrompt);
    drawn("after Reset");

    let values = start;
    for (const [name, preset] of Object.entries(presets)) {
      await run({ ref: "Presets", action: "setValue", args: [name] });
      values = { ...values, ...preset };
      expect(page.prompt(), name).toBe(written(values));
      expect(page.panel.getByRole("radio", { name })).toBeChecked();
      drawn(`with the preset ${name}`);
    }
  });
}
