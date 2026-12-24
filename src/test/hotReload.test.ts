import path from "node:path";
import { loadConfigFromFile, normalizePath, parseAst } from "vite";
import { expect, it } from "vitest";

// Not the shadcn/ui files: they come from its generator. Saving one runs the files that use it
// again, and those keep their state as long as they pass the checks below.
const sources = import.meta.glob<string>(
  [
    "/src/**/*.{ts,tsx}",
    "!/src/**/*.test.{ts,tsx}",
    "!/src/test/**",
    "!/src/main.tsx",
    "!/src/components/ui/**",
    // No code that runs, and some of what a declaration file may hold the parser below refuses.
    "!/src/**/*.d.ts",
  ],
  { query: "?raw", import: "default", eager: true },
);

// Every file a class can come from. Only the names of the shadcn/ui ones matter here.
const appFiles = { ...sources, ...import.meta.glob("/src/components/ui/**/*.{ts,tsx}") };

// One part of a file's code as the parser hands it over, in a different shape for each kind.
interface Part {
  type: string;
  start: number;
  [key: string]: any;
}

function read(file: string, text: string) {
  try {
    return parseAst(text, { lang: file.endsWith(".tsx") ? "tsx" : "ts" }) as unknown as Part;
  } catch (cause) {
    throw new Error(`${file} does not parse.`, { cause });
  }
}

// Every part of the code with what it sits in, innermost last.
function* partsOf(part: Part, around: Part[] = []): Generator<[Part, Part[]]> {
  yield [part, around];
  for (const value of Object.values(part)) {
    for (const inner of [value].flat()) {
      if (typeof inner?.type === "string") yield* partsOf(inner, [...around, part]);
    }
  }
}

const lineOf = (text: string, part: Part) => text.slice(text.lastIndexOf("\n", part.start) + 1).split("\n", 1)[0];

// Tells which export of react a piece of code stands for, under whatever name the file gave it.
function reactIn(program: Part) {
  const names = new Map<string, string>();
  for (const line of program.body as Part[]) {
    if (line.type !== "ImportDeclaration" || line.source.value !== "react" || line.importKind === "type") continue;
    for (const { local, imported, importKind } of line.specifiers as Part[]) {
      if (importKind !== "type") names.set(local.name, imported ? (imported.name ?? imported.value) : "*");
    }
  }
  return (code?: Part): string | undefined => {
    if (code?.type === "Identifier" && names.get(code.name) !== "*") return names.get(code.name);
    if (code?.type === "MemberExpression" && names.get(code.object.name) === "*") return code.property.name;
  };
}

type React = ReturnType<typeof reactIn>;

const isClassComponent = (code: Part, react: React) =>
  ["Component", "PureComponent"].includes(react(code.superClass) ?? "");

function isComponent(code: Part | undefined, react: React) {
  const named = /^[A-Z]/.test(code?.id?.name ?? "");
  if (code?.type === "FunctionDeclaration") return named && !code.async && !code.generator;
  return code?.type === "ClassDeclaration" && named && isClassComponent(code, react);
}

// The exports that are neither a component nor a type, each as the line it starts on.
function otherExports(text: string, program: Part) {
  const react = reactIn(program);
  const others = (program.body as Part[]).filter((line) => {
    if (!/^(Export|TSExportAssignment)/.test(line.type) || line.exportKind === "type") return false;
    if (line.type !== "ExportNamedDeclaration" || line.declaration) return !isComponent(line.declaration, react);
    return (line.specifiers as Part[]).some((name) => name.exportKind !== "type");
  });
  return others.map((line) => lineOf(text, line));
}

// Where an import leads inside the app, by the steps Vite takes. A package leads nowhere here.
function appFile(from: string, source: string, known: object) {
  if (!/^(@\/|\.\.?(\/|$))/.test(source)) return undefined;
  const named = path.posix.resolve(path.posix.dirname(from), source.replace(/^@\//, "/src/"));
  // TypeScript lets an import name the built file, so "./Base.js" can stand for Base.tsx.
  const starts = [named.replace(/\.jsx?$/, ""), named];
  const ends = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];
  return starts.flatMap((start) => ends.map((end) => start + end)).find((name) => name in known);
}

const isGenerated = (file: string) => file.startsWith("/src/components/ui/");

// For a file with a class component: the files its parent classes come from, which it may load, and
// the others that it loads when it runs. An "import type" is gone by then.
function classLoads(program: Part, file: string, known: object = appFiles) {
  const react = reactIn(program);
  const all = Array.from(partsOf(program), ([code]) => code);
  // A file of components exports nothing else, as the first check has it. So a class built on what
  // such a file exports is a class component too, and its own file loads the one it is built on.
  const borrowed = new Map<string, string>();
  for (const line of program.body as Part[]) {
    const page = line.type === "ImportDeclaration" && appFile(file, line.source.value, known);
    if (!page || !page.endsWith(".tsx")) continue;
    for (const { local } of line.specifiers as Part[]) borrowed.set(local.name, page);
  }
  const parentFile = (code: Part) => borrowed.get(code.superClass?.name ?? code.superClass?.object?.name);
  const isOne = (code: Part) =>
    /^Class(Declaration|Expression)$/.test(code.type) && (isClassComponent(code, react) || parentFile(code));
  const classes = all.filter(isOne);
  if (classes.length === 0) return null;
  // A generated file is not held to these checks and may load anything, so it is no parent to allow.
  const parents = new Set(classes.flatMap((code) => parentFile(code) ?? []).filter((page) => !isGenerated(page)));
  const from = new Set<string>();
  for (const code of all) {
    if (code.type === "ImportDeclaration" && code.importKind !== "type") from.add(code.source.value);
    if (code.type === "ImportExpression") from.add(code.source.value ?? "import()");
    const meta = code.type === "CallExpression" && code.callee.object?.type === "MetaProperty";
    if (meta && String(code.callee.property?.name).startsWith("glob")) from.add("import.meta.glob()");
  }
  const loads = Array.from(from, (source) => appFile(file, source, known) ?? source);
  return { parents: [...parents], others: loads.filter((name) => name !== "react" && !parents.has(name)) };
}

// Each file with a class component, with what it loads and may not, and the rule for that file in words.
function classFiles(list: { file: string; program: Part }[]) {
  return list.flatMap(({ file, program }) => {
    const loads = classLoads(program, file);
    if (!loads) return [];
    const allowed = ["react", ...loads.parents].join(" and ");
    const generated = "The files in src/components/ui may load anything, so none is allowed, not even as a parent.";
    const why = `${file} holds a class component, so it may import ${allowed} and nothing else.`;
    return [{ others: loads.others, why: loads.others.some(isGenerated) ? `${why} ${generated}` : why }];
  });
}

const WRAPS = ["TSAsExpression", "TSSatisfiesExpression", "TSNonNullExpression"];

// The contexts that a second run of the file would make again, each as the line that makes it.
function looseContexts(text: string, program: Part) {
  const react = reactIn(program);
  const all = Array.from(partsOf(program));
  const isHotData = ({ type, object, property }: Part) =>
    type === "MemberExpression" &&
    property.name === "data" &&
    object.property?.name === "hot" &&
    object.object?.type === "MetaProperty";
  const holdsHotData = (code: Part) => Array.from(partsOf(code), ([inner]) => inner).some(isHotData);
  const keepers = all.filter(([code]) => code.type === "VariableDeclarator" && holdsHotData(code));
  const kept = new Set(keepers.map(([code]) => code.id.name));
  const loose = all.filter(([code, around]) => {
    if (code.type !== "CallExpression" || react(code.callee) !== "createContext") return false;
    const holder = around.filter((outer) => !WRAPS.includes(outer.type)).at(-1);
    let target = holder?.left;
    while (target?.type === "MemberExpression") target = target.object;
    return !(holder?.type === "AssignmentExpression" && holder.operator === "??=" && kept.has(target?.name));
  });
  return loose.map(([code]) => lineOf(text, code));
}

const files = Object.entries(sources).map(([file, text]) => ({ file, text, program: read(file, text) }));

it("keeps hot reload working: a file with components exports nothing else", () => {
  const pages = files.filter(({ file }) => file.endsWith(".tsx"));
  expect(pages.length).toBeGreaterThan(30);
  for (const { file, text, program } of pages) {
    const how = 'Write a component as "export function Name" and move every other export to a .ts file of its own.';
    const why = `${file} has an export this check does not know as a component or a type. ${how}`;
    expect(otherExports(text, program), why).toEqual([]);
  }
});

it("keeps hot reload working: a file with a class component loads only the file of its parent class", () => {
  const classes = classFiles(files);
  expect(classes.length).toBeGreaterThan(0);
  // React mounts a class again whenever its file runs again, and saving a file it loads can do that.
  // Saving the parent's file mounts the parent's own again anyway, and that file is held to this too.
  for (const { others, why } of classes) expect(others, why).toEqual([]);
});

it("keeps hot reload working: a context is made once, however often its file runs", () => {
  const makers = files.filter(({ text }) => /\bcreateContext\b/.test(text));
  expect(makers.length).toBeGreaterThan(0);
  for (const { file, text, program } of makers) {
    // A second run would make a second context, and what is already drawn still reads the first.
    const how = "(kept.context ??= createContext(...)), with kept read from import.meta.hot?.data";
    const why = `${file} makes a context, so it has to keep it the way useSandbox.ts does: ${how}.`;
    expect(looseContexts(text, program), why).toEqual([]);
  }
});

const REACT = 'import { Component, createContext } from "react";\n';
const KEPT = `${REACT}const kept: { context?: unknown } = import.meta.hot?.data ?? {};\n`;

it.each([
  [
    "a component and its types",
    'export function Page() {}\nexport interface Props {}\nexport type { A } from "./a";',
    [],
  ],
  ["a default component", "export default function Page() {}", []],
  ["a class component", `${REACT}export class Guard extends Component {}`, []],
  [
    "sample code that starts a line with export",
    "export function Page() {\n  return `\nexport const answer = 42;\n`;\n}",
    [],
  ],
  ["a constant", "export const answer = 42;", ["export const answer = 42;"]],
  ["a hook", "export function useAnswer() {}", ["export function useAnswer() {}"]],
  [
    "a function that only looks like a component",
    "export async function Page() {}",
    ["export async function Page() {}"],
  ],
  ["a generator", "export function* Page() {}", ["export function* Page() {}"]],
  ["a class that is no component", "export class Store {}", ["export class Store {}"]],
  [
    "a class component without a capital",
    `${REACT}export class guard extends Component {}`,
    ["export class guard extends Component {}"],
  ],
  ["a default by name", "function Page() {}\nexport default Page;", ["export default Page;"]],
  ["a list of names", "function Page() {}\nexport { Page };", ["export { Page };"]],
  [
    "a list with one name that is no type",
    "function Page() {}\ninterface Props {}\nexport { type Props, Page };",
    ["export { type Props, Page };"],
  ],
  ["a list of types", "interface Props {}\nexport { type Props };", []],
  ["everything from another file", 'export * from "./other";', ['export * from "./other";']],
])("the export check knows %s", (_, text, others) => {
  expect(otherExports(text, read("sample.tsx", text))).toEqual(others);
});

it.each([
  ["no class component", 'import { cn } from "cn";\nclass Vector {}\nexport function Page() {}', null],
  [
    "a class component",
    `${REACT}import { cn } from "cn";\nclass Guard extends Component {}`,
    { parents: [], others: ["cn"] },
  ],
  [
    "one that imports only types",
    `${REACT}import type { Props } from "./props";\nclass Guard extends Component {}`,
    { parents: [], others: [] },
  ],
  [
    "one written as a value, in a file that loads late",
    `${REACT}const Guard = class extends Component {};\nconst late = () => import("./late");`,
    { parents: [], others: ["./late"] },
  ],
  [
    "one named through all of react, in a file that loads by pattern",
    'import * as React from "react";\nclass Guard extends React.PureComponent {}\nimport.meta.glob("./*.ts");',
    { parents: [], others: ["import.meta.glob()"] },
  ],
  [
    "one that loads nothing but react and the file of its parent",
    `${REACT}import { Base } from "./Base";\nclass Guard extends Base {}`,
    { parents: ["/src/pages/Base.tsx"], others: [] },
  ],
  [
    "one that loads a file of components it is not built on",
    'import { Base } from "./Base";\nimport { Page } from "../Base";\nclass Guard extends Base {}',
    { parents: ["/src/pages/Base.tsx"], others: ["/src/Base.tsx"] },
  ],
  [
    "two in one file, each with a parent of its own",
    'import { Base } from "./Base";\nimport { Kit } from "./kit";\nclass A extends Base {}\nclass B extends Kit {}',
    { parents: ["/src/pages/Base.tsx", "/src/pages/kit/index.tsx"], others: [] },
  ],
  [
    "one built on a class that all of such a file was imported for",
    'import * as base from "@/pages/Base";\nconst Guard = class extends base.Base {};',
    { parents: ["/src/pages/Base.tsx"], others: [] },
  ],
  [
    "one built on a class under another name",
    'import { Base as Parent } from "./Base";\nclass Guard extends Parent {}',
    { parents: ["/src/pages/Base.tsx"], others: [] },
  ],
  [
    "one built on a default class",
    'import Base from "./Base";\nclass Guard extends Base {}',
    { parents: ["/src/pages/Base.tsx"], others: [] },
  ],
  [
    "one built on a class from a generated file, which may load anything",
    'import { Base } from "@/components/ui/base";\nclass Guard extends Base {}',
    { parents: [], others: ["/src/components/ui/base.tsx"] },
  ],
  ...[
    ["./Base", "/src/pages/Base.tsx"],
    ["../Base", "/src/Base.tsx"],
    ["./Base.tsx", "/src/pages/Base.tsx"],
    ["./Base.js", "/src/pages/Base.tsx"],
    ["./Base.jsx", "/src/pages/Base.tsx"],
    ["./kit", "/src/pages/kit/index.tsx"],
    [".", "/src/pages/index.tsx"],
    ["./", "/src/pages/index.tsx"],
    ["..", "/src/index.tsx"],
  ].map(([source, parent]): [string, string, object] => [
    `one that names the file of its parent as "${source}"`,
    `import { cn } from "cn";\nimport { Base } from "${source}";\nclass Guard extends Base {}`,
    { parents: [parent], others: ["cn"] },
  ]),
  [
    "a class built on a plain one from the app",
    'import { Base } from "@/lib/plain";\nclass Odd extends Base {}',
    null,
  ],
  [
    "a class built on a package's, where a file beside it has that name",
    'import { Base } from "Base";\nclass Odd extends Base {}',
    null,
  ],
  [
    "a class built on a Component that is not React's",
    'import { Component } from "kit";\nclass Odd extends Component {}',
    null,
  ],
])("the class check knows %s", (_, text, loads) => {
  const places = ["pages/Base.tsx", "pages/index.tsx", "pages/kit/index.tsx", "Base.tsx", "index.tsx"];
  const names = [...places, "components/ui/base.tsx", "lib/plain.ts"].map((name) => [`/src/${name}`, ""]);
  expect(classLoads(read("sample.tsx", text), "/src/pages/sample.tsx", Object.fromEntries(names))).toEqual(loads);
});

// These name real files of the app, and are read the way the check above reads all of them.
it.each([
  [
    "a class built on one of the app's own",
    'import { cn } from "cn";\nimport { ErrorBoundary as Base } from "./ErrorBoundary";\nclass Guard extends Base {}',
    ["cn"],
    "import react and /src/components/ErrorBoundary.tsx and nothing else.",
  ],
  [
    "a class built on what one of the app's generated files exports",
    'import { Button } from "./ui/button";\nclass Odd extends Button {}',
    ["/src/components/ui/button.tsx"],
    "import react and nothing else. The files in src/components/ui may load anything",
  ],
])("the class check knows %s", (_, text, others, rule) => {
  const sample = { file: "/src/components/sample.tsx", program: read("sample.tsx", text) };
  expect(classFiles([sample])).toEqual([{ others, why: expect.stringContaining(rule) }]);
});

it.each([
  ["one that is kept", `${KEPT}export const Shared = (kept.context ??= createContext(null));`, []],
  [
    "one that is kept, with its type",
    `${KEPT}export const Shared = (kept.context ??= createContext<number>(1)) as object;`,
    [],
  ],
  [
    "one that is kept, and typed where it is made",
    `${KEPT}export const Shared = (kept.context ??= createContext(1) as unknown);`,
    [],
  ],
  [
    "one that is kept, and checked where it is made",
    `${KEPT}export const Shared = (kept.context ??= createContext(1) satisfies object);`,
    [],
  ],
  [
    "one that is kept, and sworn to be there",
    `${KEPT}export const Shared = (kept.context ??= createContext(1)!);`,
    [],
  ],
  [
    "one that is kept a few steps down",
    `${KEPT}export const Shared = (kept.app.context ??= createContext(1));`,
    [],
  ],
  [
    "one made on every run",
    `${REACT}export const Shared = createContext(null);`,
    ["export const Shared = createContext(null);"],
  ],
  [
    "one that every run puts in the place of the one kept",
    `${KEPT}export const Shared = (kept.context = createContext(null));`,
    ["export const Shared = (kept.context = createContext(null));"],
  ],
  [
    "one made under another name",
    'import { createContext as make } from "react";\nexport const Shared = make(null);',
    ["export const Shared = make(null);"],
  ],
  [
    "one beside a comment that names the place",
    `${REACT}// import.meta.hot?.data\nexport const Shared = createContext(null);`,
    ["export const Shared = createContext(null);"],
  ],
  [
    "one kept in something that every run makes anew",
    `${REACT}const kept: { context?: unknown } = {};\nexport const Shared = (kept.context ??= createContext(null));`,
    ["export const Shared = (kept.context ??= createContext(null));"],
  ],
  ...["import.meta.hot?.accept", "import.meta.env.data", "window.hot.data"].map((place) => [
    `one kept in ${place}, which is not what a run hands to the next`,
    `${REACT}const kept: any = ${place} ?? {};\nexport const Shared = (kept.context ??= createContext(null));`,
    ["export const Shared = (kept.context ??= createContext(null));"],
  ]),
])("the context check knows %s", (_, text, loose) => {
  expect(looseContexts(text as string, read("sample.ts", text as string))).toEqual(loose);
});

it("keeps the dev server off second checkouts, however their folder is spelled", async () => {
  // Counted from this file. The tests can be started from any folder.
  const root = normalizePath(path.resolve(import.meta.dirname, "../.."));
  const config = path.join(root, "vite.config.ts");
  const loaded = await loadConfigFromFile({ command: "serve", mode: "development" }, config, root);
  const [ignores] = loaded?.config.server?.watch?.ignored as [(file: string) => boolean];
  const second = "/.claude/worktrees/second/src/App.tsx";
  // Only plain letters, because a letter like ß does not come back from capitals as it went in.
  const shout = (text: string) => text.replace(/[a-z]+/g, (letters) => letters.toUpperCase());
  expect(ignores(`${root}/.claude/worktrees`)).toBe(true);
  expect(ignores(`${root}${second}`)).toBe(true);
  expect(ignores(`${root.toLowerCase()}${second}`)).toBe(true);
  expect(ignores(shout(`${root}${second}`))).toBe(true);
  // This checkout's own files, also when it is a second checkout itself.
  expect(ignores(`${root}/src/App.tsx`)).toBe(false);
  expect(ignores(`${root}/.claude/launch.json`)).toBe(false);
  expect(ignores(`${root}/.claude/worktrees-kept/notes.md`)).toBe(false);
});
