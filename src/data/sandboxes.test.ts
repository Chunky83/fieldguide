import { describe, expect, it } from "vitest";
import { sandboxes } from "@/data/sandboxes";
import { specimenOrder } from "@/data/terms";
import {
  activePreset,
  initialValues,
  promptText,
  renderPrompt,
  shuffleValues,
  snap,
  type Params,
  type Sandbox,
  type ValuesOf,
} from "@/lib/params";
import { otherValues } from "@/test/otherValues";

const all = Object.entries(sandboxes) as unknown as [string, Sandbox][];

// The same "random" numbers on every run.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

const words = (label: string) => label.toLowerCase().split(/\s+/);

it("has one sandbox for every term", () => {
  expect(Object.keys(sandboxes).sort()).toEqual([...specimenOrder].sort());
});

describe.each(all)("%s", (_, definition) => {
  const { params, presets = {} } = definition;
  const initial = initialValues(params);
  const promptWith = (values: Partial<ValuesOf<Params>>) =>
    promptText(renderPrompt(definition, { ...initial, ...values }));

  it("writes every setting into the prompt, except the ones that only change the view", () => {
    const before = promptWith({});
    for (const [key, param] of Object.entries(params)) {
      for (const value of otherValues(param)) {
        const after = promptWith({ [key]: value });
        if (param.view) expect(after, `${key} is a view setting`).toBe(before);
        else expect(after, `${key} = ${JSON.stringify(value)}`).not.toBe(before);
      }
    }
  });

  it("starts on values the controls can show", () => {
    for (const [key, param] of Object.entries(params)) {
      expect(snap(param, param.initial), key).toBe(param.initial);
      if (param.kind === "choice") expect(param.options).toContain(param.initial);
      if (param.kind === "text") expect(param.initial.length).toBeLessThanOrEqual(param.maxLength);
    }
  });

  it("has presets the controls can show, each different from the others", () => {
    for (const [name, preset] of Object.entries(presets)) {
      for (const [key, value] of Object.entries(preset)) {
        const param = params[key];
        expect(param, `${name} sets ${key}`).toBeDefined();
        expect(param.view, `${name} sets ${key}`).toBeFalsy();
        expect(snap(param, value), `${name} sets ${key}`).toBe(value);
        if (param.kind === "choice") expect(param.options).toContain(value);
      }
      expect(activePreset(definition, { ...initial, ...preset })).toBe(name);
    }
  });

  it("writes another complete prompt on every shuffle", () => {
    const random = seeded(7);
    let values = initial;
    for (let i = 0; i < 100; i++) {
      const before = promptWith(values);
      values = { ...values, ...shuffleValues(definition, values, random) };
      const segments = renderPrompt(definition, values);
      expect(promptText(segments)).not.toBe(before);
      expect(promptText(segments)).not.toMatch(/undefined|null|NaN|Infinity|\[object| {2}|\s[,.]/);
      expect(segments.some((segment) => segment.live)).toBe(true);
    }
  });

  it('never writes "a" before a number that needs "an", like 18 or 80', () => {
    for (const [key, param] of Object.entries(params)) {
      if (param.kind !== "range") continue;
      for (let value = param.min; value <= param.max; value += param.step) {
        expect(promptWith({ [key]: value })).not.toMatch(/\ba (?:8|1[18](?!\d))/i);
      }
    }
  });

  it("has control labels that can be told apart by their words", () => {
    const labels = Object.values(params)
      .filter((param) => param.kind !== "stage")
      .map((param) => param.label);
    for (const label of labels) {
      const matches = labels.filter((other) => words(label).every((word) => words(other).includes(word)));
      expect(matches).toEqual([label]);
    }
  });
});
