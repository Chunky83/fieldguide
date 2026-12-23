import { expect, it } from "vitest";

// Not the shadcn/ui files: they come from its generator, and nothing reads state through them.
const files = import.meta.glob<string>(
  ["/src/**/*.tsx", "!/src/**/*.test.tsx", "!/src/test/**", "!/src/main.tsx", "!/src/components/ui/**"],
  { query: "?raw", import: "default", eager: true },
);

function exportedNames(text: string) {
  const declared = [...text.matchAll(/^export (?:default )?(?:async )?(?:function|const|let|class) (\w+)/gm)];
  const listed = [...text.matchAll(/^export \{([^}]*)\}/gm)].flatMap((match) =>
    match[1]
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith("type "))
      .map((name) => name.split(" as ").pop() ?? name),
  );
  return [...declared.map((match) => match[1]), ...listed];
}

it("keeps hot reload working: a file with components exports nothing else", () => {
  expect(Object.keys(files).length).toBeGreaterThan(30);
  for (const [file, text] of Object.entries(files)) {
    const others = exportedNames(text).filter((name) => !/^[A-Z]/.test(name));
    expect(others, `${file} also exports ${others.join(", ")}. Move that to a .ts file of its own.`).toEqual([]);
  }
});
