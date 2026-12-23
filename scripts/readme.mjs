// Keeps README.md in step with the app: the terms, the prompts, and the address of the app.
// That address is "homepage" in package.json, so change it there.
//
//   npm run readme             writes the text again
//   npm run readme isometric   first takes the pictures of that term again
//   npm run readme clip        first takes the opening clip again
//   npm run readme all         first takes every picture again
//
// Pictures need the app running and Chrome installed. FIELDGUIDE_URL says where the app is.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const ABOUT = {
  ui: "How a screen is laid out, and what the eye finds first.",
  "ux-flow": "How an interface feels to use.",
  shaders: "Small programs that decide the color of every pixel.",
  "visual-styles": "Ways to dress an interface.",
  "art-styles": "Ways to draw a world.",
  motion: "How things get from one place to another.",
};

// "Try this first" offers a few settings of one slider. The first one is open.
const TOUR = {
  "coyote-time": {
    control: "grace",
    picks: {
      0: "The box falls. Without a grace window, every late press is a miss.",
      50: "Still a fall. The window closes just before the press.",
      120: "It makes the jump. The dashed box is the fall it was saved from.",
    },
  },
  glassmorphism: {
    control: "fill",
    picks: {
      6: "Lovely glass, but the words sink into the blue.",
      16: "This is as thin as it gets. One step less, and the text is too hard to read.",
      30: "Easy to read, but the blue fades, and so does the look of glass.",
    },
  },
  "spring-physics": {
    control: "damping",
    picks: {
      6: "It shoots past the target and swings back, again and again.",
      24: "No bounce, and the first one to rest.",
      60: "No bounce either, but now it crawls. It takes as long as the one that wobbles.",
    },
  },
};

const at = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url));

// The app's own TypeScript, with its "@/" imports, which plain Node can't read.
async function load(file) {
  const { module } = await runnerImport(at(file), { resolve: { alias: { "@": at("src") } } });
  return module;
}

const { registry, specimenOrder } = await load("src/data/terms.ts");
const { CATEGORY_LABELS, CATEGORY_ORDER } = await load("src/types/fieldguide.ts");
const { sandboxes } = await load("src/data/sandboxes.ts");
const { formatValue, initialValues, renderPrompt } = await load("src/lib/params.ts");
const { homepage } = JSON.parse(await readFile(at("package.json"), "utf8"));
const isPublic = !/\/\/(localhost|127\.)/.test(homepage);
const terms = specimenOrder.map((id) => ({
  ...registry[id],
  name: registry[id].name.replace(/ \(.*\)$/, ""),
  link: `${homepage}/t/${id}`,
}));

const wanted = process.argv.slice(2);
const pictures = ["clip", ...specimenOrder];
const unknown = wanted.filter((name) => name !== "all" && !pictures.includes(name));
if (unknown.length) throw new Error(`No picture called ${unknown.join(", ")}. Try all, clip or a term id.`);
if (wanted.length) {
  const { takePictures } = await import("./readme-pictures.mjs");
  await takePictures(terms, wanted.includes("all") ? pictures : wanted, TOUR);
}

const REDUCED = "(prefers-reduced-motion:reduce)";
const DARK = "(prefers-color-scheme:dark)";

// Each picture comes in light and dark. One that moves also has a still, for people who want that.
function picture(name, attributes) {
  const file = `docs/readme/${name}`;
  const sources = [[`(prefers-color-scheme: dark)`, `${file}-dark`]];
  if (existsSync(at(`${file}-still-light.webp`))) {
    sources.unshift([`${REDUCED} and ${DARK}`, `${file}-still-dark`], [REDUCED, `${file}-still-light`]);
  }
  const lines = sources.map(([media, src]) => `<source media="${media}" srcset="${src}.webp">`);
  return `<picture>${lines.join("")}<img src="${file}-light.webp" ${attributes}></picture>`;
}

// One setting is open at a time, and its picture floats next to the whole list. In an older browser more
// than one can be open. There each one starts below the picture before it.
function picks(id) {
  const { control, picks } = TOUR[id];
  const { params } = sandboxes[id];
  return Object.entries(picks)
    .map(([value, result], index) => {
      const setting = `${params[control].label} ${formatValue(params[control], value)}`;
      const prompt = renderPrompt(sandboxes[id], { ...initialValues(params), [control]: Number(value) });
      return `<details name="${id}"${index === 0 ? " open" : ""}>
<summary><b>${setting}</b></summary>
<br clear="all">

${picture(`tour/${id}-${value}`, `align="right" width="360" alt="The ${registry[id].name} demo with ${setting}"`)}
${result}

> ${prompt.map(({ text, live }) => (live ? `**${text}**` : text)).join("")}

</details>`;
    })
    .join("\n\n");
}

const card = ({ id, name, meaning, link }) =>
  `<a href="${link}" title="${meaning.split(/(?<=\.) /)[0].replaceAll('"', "&quot;")}">${picture(`index/${id}`, `width="144" alt="${name}"`)}</a>`;

const shelf = (category) => `### ${CATEGORY_LABELS[category]}

${ABOUT[category] ?? ""}

${terms.filter((term) => term.category === category).map(card).join("\n")}`;

// A code block has a copy button on GitHub, but it does not wrap long lines.
const entry = ({ name, meaning, prompt }) => `<details>
<summary>${name}</summary>
<br>

${meaning}

\`\`\`text
${prompt.fullPrompt.replace(/(.{1,88})(?: |$)/g, "$1\n").trim()}
\`\`\`

</details>`;

const BLOCKS = {
  open: `<p><a href="${isPublic ? `${homepage}/t/pbr-material` : "#start-it"}">
  <picture>
    <source media="${REDUCED} and (max-width:480px) and ${DARK}" srcset="docs/readme/clip-phone-still-dark.webp">
    <source media="${REDUCED} and (max-width:480px)" srcset="docs/readme/clip-phone-still-light.webp">
    <source media="${REDUCED} and ${DARK}" srcset="docs/readme/clip-still-dark.webp">
    <source media="${REDUCED}" srcset="docs/readme/clip-still-light.webp">
    <source media="(max-width:480px) and ${DARK}" srcset="docs/readme/clip-phone-dark.webp">
    <source media="(max-width:480px)" srcset="docs/readme/clip-phone-light.webp">
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/clip-dark.webp">
    <img src="docs/readme/clip-light.webp" width="838" alt="The PBR Material page. As the Roughness slider moves, a gold ball turns from a mirror into dull cast metal, and the number and the words in the prompt change with it.">
  </picture>
</a></p>

${
  isPublic
    ? `**[Open FieldGuide](${homepage})** and play, or start right here.`
    : `> [!NOTE]
> You can play right here, on this page. Only the links to single terms need the app. It has no public copy yet, so [start your own](#start-it) to follow them.`
}`,

  ...Object.fromEntries(Object.keys(TOUR).map((id) => [id, `${picks(id)}\n\n<br clear="all">`])),

  index: `${terms.length} terms in ${CATEGORY_ORDER.length} categories. Point at a picture to read what it means. ${isPublic ? "A click opens its page." : "Once you have [started the app](#start-it), a click opens its page."}

${CATEGORY_ORDER.map(shelf).join("\n\n")}

<details>
<summary><b>All ${terms.length} in words, each with a prompt to copy</b></summary>
<br>

${terms.map(entry).join("\n\n")}

</details>`,
};

// Git may have given the file Windows line endings. They come back when it is written.
const file = await readFile(at("README.md"), "utf8");
let readme = file.replaceAll("\r\n", "\n");
for (const [name, text] of Object.entries(BLOCKS)) {
  const block = new RegExp(`(<!-- ${name}: .*-->)[^]*(<!-- /${name} -->)`);
  readme = readme.replace(block, (_, start, end) => `${start}\n${text}\n${end}`);
}
readme = readme.replace(/https?:\/\/[^\s"'()<>]+(?=\/t\/[a-z0-9-])/g, homepage);
await writeFile(at("README.md"), file.includes("\r\n") ? readme.replaceAll("\n", "\r\n") : readme);
// Leaving also stops Chrome. Closing it first can take a minute on Windows.
process.exit();
