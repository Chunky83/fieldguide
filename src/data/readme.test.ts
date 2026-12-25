import { describe, expect, it } from "vitest";
import { homepage } from "../../package.json";
import rawGuide from "../../CONTRIBUTING.md?raw";
import raw from "../../README.md?raw";
import { sandboxes, type SandboxId } from "@/data/sandboxes";
import { registry, specimenOrder } from "@/data/terms";
import { formatValue, initialValues, promptText, renderPrompt, type Sandbox } from "@/lib/params";
import { CATEGORY_LABELS } from "@/types/fieldguide";

// Git may have given the file Windows line endings.
const readme = raw.replaceAll("\r\n", "\n");
const guide = rawGuide.replaceAll("\r\n", "\n");
const pictures = Object.keys(import.meta.glob("../../docs/readme/**/*.webp")).map((file) =>
  file.replace("../../", ""),
);

function found(pattern: RegExp) {
  return [...readme.matchAll(pattern)].map((match) => match[1]);
}

describe("README", () => {
  it.each(specimenOrder)("shows %s under its category", (id) => {
    const [, shelf = ""] = readme.split(`\n### ${CATEGORY_LABELS[registry[id].category]}\n`);
    expect(
      shelf.split("\n### ")[0].includes(`<a href="${homepage}/t/${id}" title=`),
      `Run "npm run readme ${id}" with the app open to add its picture.`,
    ).toBe(true);
  });

  it.each(specimenOrder)("has the prompt of %s as the app writes it", (id) => {
    const prompts = found(/```text\n([^]*?)\n```/g).map((prompt) => prompt.replaceAll("\n", " "));
    expect(prompts, 'Run "npm run readme" to write the prompts again.').toContain(
      registry[id].prompt.fullPrompt,
    );
  });

  it.each(specimenOrder)("says what %s means in the words of the app", (id) => {
    const { meaning } = registry[id];
    const first = meaning.split(/(?<=\.) /)[0].replaceAll('"', "&quot;");
    const hint = 'Run "npm run readme" to write the meanings again.';
    expect(readme.includes(`<a href="${homepage}/t/${id}" title="${first}">`), hint).toBe(true);
    expect(readme.includes(`\n\n${meaning}\n\n`), hint).toBe(true);
  });

  it("shows the prompt that belongs to each setting you can pick", () => {
    const picks = [
      ...readme.matchAll(/<details name="([a-z-]+)".*>\n<summary><b>(.+)<\/b>[^]*?\n> (.+)\n/g),
    ];
    expect(picks.length).toBeGreaterThan(0);
    for (const [, id, setting, prompt] of picks) {
      const definition: Sandbox = sandboxes[id as SandboxId];
      const [key, param] = Object.entries(definition.params).find(([, { label }]) =>
        setting.startsWith(`${label} `),
      )!;
      const value = parseFloat(setting.slice(param.label.length));
      expect(setting).toBe(`${param.label} ${formatValue(param, value)}`);
      expect(prompt.replaceAll("**", "")).toBe(
        promptText(renderPrompt(definition, { ...initialValues(definition.params), [key]: value })),
      );
    }
  });

  it("links to pages that exist, all at one address", () => {
    const links = found(/["(](https?:[^\s")]*\/t\/[^\s")]*)[")]/g);
    const pages = specimenOrder.map((id) => `${homepage}/t/${id}`);
    expect(links.filter((link) => !pages.includes(link))).toEqual([]);
  });

  it("keeps no term on the waiting list once it has a page", () => {
    const [, list = ""] = guide.split("\n## Terms that wait for a page\n");
    const waiting = [...list.split("\n## ")[0].matchAll(/^- \*\*(.+?)\*\*:/gm)].map(([, name]) => name.toLowerCase());
    expect(waiting.length).toBeGreaterThan(0);
    const here = specimenOrder.flatMap((id) => [registry[id].name, ...registry[id].aliases]);
    const hint = "Take the term off the list in CONTRIBUTING.md.";
    expect(waiting.filter((name) => here.some((word) => word.toLowerCase() === name)), hint).toEqual([]);
  });

  it("shows pictures that exist, and every picture there is", () => {
    expect([...new Set(found(/(?:src|srcset)="([^"]+)"/g))].sort()).toEqual(pictures.sort());
  });
});
