// Works every term page in a real browser: each control from the keyboard, then the stage by hand.
// Start the app first. FIELDGUIDE_ONLY=wireframe,dithering sticks to those pages.
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const BASE = process.env.FIELDGUIDE_URL ?? "http://127.0.0.1:4173";
const SHOTS = process.env.FIELDGUIDE_SHOTS ?? path.join(tmpdir(), "fieldguide-shots");
const ONLY = process.env.FIELDGUIDE_ONLY?.split(",");
const WINDOWS = 4;
const DESKTOP = { width: 1280, height: 1500 };
const PHONE = { width: 390, height: 844 };

// A graphics card draws WebGL many times faster, but Linux build servers have none.
const GRAPHICS =
  process.platform === "linux"
    ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : ["--enable-gpu"];

// A picture at rest can't show these. They need motion or the pointer, so BY_HAND covers them.
const NOT_AT_REST = [
  "affordance lift",
  "affordance cursor",
  "coyote-time speed",
  "spatial-flow entry",
  "phong-attenuation orbit",
  "easing-curve duration",
  "easing-curve slow",
];

function check(ok, message) {
  if (!ok) throw new Error(message);
}

// Gives up after 5 seconds, but never before 5 tries, because a busy computer is slow at each one.
async function until(done, message) {
  const end = Date.now() + 5000;
  for (let tries = 1; !(await done()); tries++) {
    check(tries < 5 || Date.now() < end, message);
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
}

async function still(picture) {
  let last = await picture.screenshot();
  await until(async () => {
    const next = await picture.screenshot();
    const same = next.equals(last);
    last = next;
    return same;
  }, "the picture never comes to rest");
  return last;
}

// A graphics card may round a few pixels differently in its next frame, by one step out of 255.
async function looksSame(one, other) {
  if (one.equals(other)) return true;
  const [a, b] = await Promise.all([one, other].map((png) => sharp(png).raw().toBuffer()));
  return a.length === b.length && a.every((level, i) => Math.abs(level - b[i]) <= 1);
}

// Tells how much of the picture passes each test on a pixel's red, green and blue.
async function shares(page, picture, tests) {
  const png = (await still(picture)).toString("base64");
  const bytes = await page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const pen = new OffscreenCanvas(image.width, image.height).getContext("2d");
    pen.drawImage(image, 0, 0);
    return pen.getImageData(0, 0, image.width, image.height).data;
  }, png);
  const counts = tests.map(() => 0);
  for (let i = 0; i < bytes.length; i += 4) {
    tests.forEach((test, k) => test(bytes[i], bytes[i + 1], bytes[i + 2]) && counts[k]++);
  }
  return counts.map((count) => count / (bytes.length / 4));
}

async function open(page, id, reducedMotion) {
  await page.emulateMedia({ reducedMotion });
  await page.goto(`${BASE}/t/${id}`, { waitUntil: "commit" });
  await page.waitForFunction(() => {
    const stage = document.querySelector("[data-testid=stage]");
    return stage?.querySelector("canvas, svg, button") && !/Loading the demo/.test(stage.textContent);
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise(requestAnimationFrame);
    // Three.js signs its canvas once it can draw. The coyote page has a plain 2D canvas.
    const canvas = document.querySelector("[data-testid=stage] canvas:not([data-testid])");
    while (canvas && !canvas.dataset.engine) await frame();
    for (let i = 0; i < 3; i++) await frame();
  });

  const stage = page.getByTestId("stage");
  // Not the stage itself, which grows along when the prompt gets longer. Some pages have more
  // canvases below the main one.
  const canvas = stage.locator("canvas").first();
  const picture = (await canvas.count()) > 0 ? canvas : stage.locator("> *");
  const prompt = () => page.getByTestId("prompt").textContent();
  return {
    page,
    stage,
    picture,
    prompt,
    panel: page.getByTestId("panel"),
    async rewrites(act) {
      const before = await prompt();
      await act();
      await until(async () => (await prompt()) !== before, "the prompt did not follow");
    },
    async redraws(act) {
      const before = await still(picture);
      await act();
      await until(async () => !(await looksSame(await picture.screenshot(), before)), "the picture did not change");
    },
  };
}

const WORK = {
  async range(page, control) {
    const slider = control.getByRole("slider");
    const read = () => slider.evaluate((node) => node.getAttribute("aria-valuenow") ?? node.value);
    await slider.focus();
    const before = await read();
    for (const key of ["ArrowRight", "ArrowLeft"]) {
      for (let press = 0; press < 3; press++) await page.keyboard.press(key);
      if ((await read()) !== before) return;
    }
  },
  async choice(page, control) {
    await control.getByRole("radio", { checked: true }).focus();
    await page.keyboard.press("ArrowRight");
  },
  async toggle(page, control) {
    await control.getByRole("switch").focus();
    await page.keyboard.press("Space");
  },
  async text(page, control) {
    await control.getByRole("textbox").focus();
    await page.keyboard.press("ControlOrMeta+A");
    await page.keyboard.type("Hi");
  },
  async color(page, control) {
    await control.getByRole("button").focus();
    await page.keyboard.press("Enter");
    await page.getByRole("textbox", { name: /as hex$/ }).fill("#0f766e");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
  },
};

async function workControls(id, page) {
  const { panel, picture, prompt } = await open(page, id, "reduce");
  const start = await prompt();
  const rest = await still(picture);
  const atRest = async () => looksSame(await picture.screenshot(), rest);
  const reset = page.getByRole("button", { name: "Reset" });
  const controls = await panel.locator("[data-param]").all();
  check(controls.length > 0, "no controls");

  for (const control of controls) {
    const { param, kind, view } = await control.evaluate((node) => ({ ...node.dataset }));
    await WORK[kind](page, control);
    if (view) {
      check((await prompt()) === start, `${param} is only for viewing, but it changed the prompt`);
    } else {
      await until(async () => (await prompt()) !== start, `${param} does not change the prompt`);
    }
    if (!NOT_AT_REST.includes(`${id} ${param}`)) {
      await until(async () => !(await atRest()), `${param} does not change the picture`);
    }
    const focused = await page.evaluate(() => document.activeElement !== document.body);
    check(focused, `${param} loses the keyboard focus`);
    await reset.click();
    await until(async () => (await prompt()) === start, `Reset does not undo ${param} in the prompt`);
    await until(atRest, `Reset does not undo ${param} in the picture`);
  }

  await page.getByRole("button", { name: "Shuffle" }).click();
  await until(async () => (await prompt()) !== start, "Shuffle does nothing");
  await checkLayout(page, "after a shuffle");
  return controls.length;
}

async function checkLayout(page, when) {
  const problems = await page.evaluate(() => {
    const found = [];
    const { scrollWidth, clientWidth } = document.documentElement;
    if (scrollWidth > clientWidth) found.push(`the page is ${scrollWidth - clientWidth}px too wide`);
    const main = document.querySelector("main");
    const junk = main.innerText.match(/\bNaN\b|\bundefined\b|\[object \w+\]/);
    if (junk) found.push(`the text says ${junk[0]}`);
    for (const node of main.querySelectorAll("svg, canvas, button, input:not([type=hidden]), pre")) {
      const { width, height } = node.getBoundingClientRect();
      const hidden = node.closest("[aria-hidden='true']");
      if (!hidden && (width < 1 || height < 1)) found.push(`a ${node.localName} has no size`);
    }
    return found;
  });
  check(problems.length === 0, `${when}: ${problems.join(", ")}`);
}

// A window of any height shows at least four fifths of the picture.
async function checkPicture(page) {
  for (const height of [800, 900, 1010, 1200]) {
    await page.setViewportSize({ ...DESKTOP, height });
    const hidden = await page.evaluate(async () => {
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      const dock = document.querySelector("[data-testid=dock]");
      if (getComputedStyle(dock).position !== "sticky") return 0;
      const demo = document.querySelector("[data-testid=stage]").firstElementChild;
      const picture = (demo.firstElementChild ?? demo).getBoundingClientRect();
      const covered = picture.bottom - Math.max(picture.top, dock.getBoundingClientRect().top);
      return Math.max(0, covered) / picture.height;
    });
    check(hidden < 0.21, `in a window ${height}px tall the prompt hides ${Math.round(hidden * 100)}% of the picture`);
  }
  await page.setViewportSize(DESKTOP);
}

async function drag(page, target, right, down) {
  const box = await target.boundingBox();
  check(box, "nothing to drag");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + right / 2, y + down / 2, { steps: 4 });
  await page.mouse.move(x + right, y + down, { steps: 4 });
  await page.mouse.up();
}

// Runs the noise of the page's own shader on the graphics card, along the line that the chart shows.
function landInShader({ count, octaves, scale, height }) {
  const source = window.shaders.find((text) => text.includes("float fbm("));
  const gl = new OffscreenCanvas(1, 1).getContext("webgl2");
  const program = gl.createProgram();
  const main = `void main() {
    float x = (float(gl_VertexID) / ${count - 1}.0 - 0.5) * 48.0;
    gl_Position = vec4(fbm(vec2(x, 0.0) * ${scale}, ${octaves}.0) * ${height}.0);
  }`;
  for (const [type, text] of [
    [gl.VERTEX_SHADER, source.slice(0, source.indexOf("void main()")) + main],
    [gl.FRAGMENT_SHADER, "#version 300 es\nvoid main() {}"],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.transformFeedbackVaryings(program, ["gl_Position"], gl.SEPARATE_ATTRIBS);
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, gl.createBuffer());
  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, count * 16, gl.STREAM_READ);
  gl.enable(gl.RASTERIZER_DISCARD);
  gl.beginTransformFeedback(gl.POINTS);
  gl.drawArrays(gl.POINTS, 0, count);
  gl.endTransformFeedback();
  const read = new Float32Array(count * 4);
  gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, read);
  return Array.from({ length: count }, (_, i) => read[i * 4]);
}

async function turnTheView({ page, picture, redraws }) {
  await redraws(() => drag(page, picture, 90, 20));
  await redraws(() => page.getByRole("application").press("ArrowLeft"));
}

const BY_HAND = {
  async wireframe({ stage, rewrites }) {
    await rewrites(() => stage.getByTestId("wireframe-chart").click());
  },

  async "visual-hierarchy"({ page, panel, redraws }) {
    await redraws(() => panel.getByRole("radio", { name: "Everything shouts" }).click());
    check((await page.getByTestId("verdict").getAttribute("data-ok")) === "false", "shouting passes");
  },

  async "bento-grid"({ page, stage, rewrites }) {
    // The page works out the holes itself, so compare that with where the browser puts the tiles.
    for (const name of ["Steps", "Water", "Steps", "Heart", "Water", "Workouts"]) {
      await rewrites(() => stage.getByTestId(`bento-tile-${name}`).click());
      const { cells, filled } = await stage.getByTestId("bento-tile-Steps").evaluate((tile) => {
        const grid = tile.parentElement;
        const { gridTemplateColumns, gridTemplateRows } = getComputedStyle(grid);
        const span = (line) => Number(/span (\d+)/.exec(line)?.[1] ?? 1);
        return {
          cells: gridTemplateColumns.split(" ").length * gridTemplateRows.split(" ").length,
          filled: [...grid.children]
            .map((child) => getComputedStyle(child))
            .reduce((sum, style) => sum + span(style.gridColumnStart) * span(style.gridRowStart), 0),
        };
      });
      check(cells === filled, `the grid has ${cells} cells, but tiles and holes fill ${filled}`);
    }
    await page.waitForTimeout(400);
  },

  async "nine-patch"({ page, stage, rewrites }) {
    await rewrites(() => drag(page, stage.getByTestId("ninepatch-handle"), 40, 30));
  },

  async "rice-the-design"({ page, stage, prompt }) {
    await stage.getByLabel("Terminal command").click();
    await page.keyboard.type("accent #f472b6");
    await page.keyboard.press("Enter");
    await until(async () => (await prompt()).includes("#f472b6"), "the terminal does not restyle");
  },

  async affordance({ page, stage }) {
    const save = stage.getByTestId("affordance-save");
    await save.hover();
    const style = () => save.evaluate((node) => ({ ...getComputedStyle(node) }));
    await until(async () => (await style()).translate !== "none", "the button does not lift");
    check((await style()).cursor === "pointer", "the pointer does not change over the button");
    await save.click();
    await drag(page, stage.getByTestId("affordance-chip"), 60, 0);
    await stage.getByLabel("Note").fill("Buy oats");
    await stage.getByText("You found all 3 actions").waitFor();
  },

  async "coyote-time"({ page, stage, panel }) {
    await panel.getByRole("radio", { name: "Full speed" }).click();
    await stage.getByTestId("coyote-jump").click();
    await stage.locator("[data-phase=running]").waitFor();
    // Without a press the box leaves the ledge, falls, and waits for another try.
    await stage.locator("[data-phase=down]").waitFor();
    const status = await stage.getByTestId("coyote-status").textContent();
    check(status.includes("Fell without a jump"), `after a fall it says "${status}"`);
    await page.waitForTimeout(450);
    await page.keyboard.press("Space");
    await stage.locator("[data-phase=running]").waitFor();
  },

  async "spatial-flow"({ page, stage, panel }) {
    // The entrance can be over before a picture is taken, so follow it from inside the page.
    const furthest = stage.getByTestId("spatial-layer-Detail").evaluate(
      (layer) =>
        new Promise((resolve) => {
          const end = performance.now() + 2000;
          let most = 0;
          (function look() {
            const { y } = layer.firstElementChild.getBoundingClientRect();
            most = Math.max(most, y - layer.getBoundingClientRect().y);
            if (performance.now() < end) requestAnimationFrame(look);
            else resolve(most);
          })();
        }),
    );
    await panel.getByRole("radio", { name: "Below" }).click();
    check((await furthest) > 100, "picking an entrance does not play it");
    await stage.getByRole("button", { name: "Forward" }).press("Enter");
    await stage.getByTestId("spatial-layer-Edit").waitFor();
    check(await page.evaluate(() => document.activeElement !== document.body), "Forward loses the focus");
    await stage.getByRole("button", { name: "Back to Browse" }).press("Enter");
    await stage.getByTestId("spatial-layer-Edit").waitFor({ state: "detached" });
    check(await page.evaluate(() => document.activeElement.ariaLabel === "Browse"), "Browse does not get the focus");
  },

  async sandbox({ stage, panel }) {
    const live = stage.getByTestId("sandbox-live");
    await panel.getByRole("radio", { name: "Risky idea" }).click();
    await stage.getByTestId("sandbox-draft").getByText("BUY!!!").waitFor();
    check((await live.getByText("BUY!!!").count()) === 0, "a draft reached the live site");
    await stage.getByRole("button", { name: "Publish" }).click();
    await live.getByText("BUY!!!").waitFor();
  },

  async shader(visit) {
    const { page, stage } = visit;
    await stage.getByRole("button", { name: "Shader code" }).click();
    for (const part of ["Models", "Ground", "Sky"]) {
      await stage.getByRole("radio", { name: part }).click();
      for (const kind of ["Vertex", "Fragment"]) {
        await stage.getByRole("radio", { name: kind }).click();
        const code = await stage.getByTestId("shader-code").textContent();
        const runs = await page.evaluate((text) => window.shaders.some((source) => source.includes(text)), code);
        check(runs, `the ${kind} code of ${part} is not what the graphics card runs`);
      }
    }
    await checkLayout(page, "with the code open");
    await turnTheView(visit);
  },

  "fresnel-shader": turnTheView,

  async dithering({ page, picture, redraws }) {
    const box = await picture.boundingBox();
    await redraws(() => page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7));
    await redraws(() => page.getByRole("application").press("ArrowLeft"));
  },

  "pbr-material": turnTheView,

  async "fbm-terrain"(visit) {
    const { page, stage, panel, picture } = visit;
    const lands = {
      water: (r, g, b) => r < 25 && b > g * 2 && b > 60,
      sand: (r, g, b) => r > 100 && r > g && g > b * 1.25,
      grass: (r, g, b) => g > r * 1.6 && g > b * 1.6,
      rock: (r, g, b) => r > 50 && r < 125 && Math.abs(r - g) < 6 && Math.abs(g - b) < 6,
      snow: (r, g, b) => r > 150 && Math.abs(r - g) < 6 && Math.abs(g - b) < 6,
    };
    const seen = await shares(page, picture, Object.values(lands));
    Object.keys(lands).forEach((name, i) => check(seen[i] > 0.01, `the land has no ${name}`));

    const setting = (param) =>
      panel.locator(`[data-param=${param}]`).getByRole("slider").evaluate((node) => Number(node.ariaValueNow ?? node.value));
    const [octaves, scale, height] = [await setting("octaves"), await setting("scale"), await setting("height")];
    const path = await stage.locator("figure path").last().getAttribute("d");
    const chart = path.slice(1).split("L").map((point) => (48 * (100 - point.split(" ")[1])) / 100);
    const land = await page.evaluate(landInShader, { count: chart.length, octaves, scale, height });
    const gap = Math.max(...land.map((y, i) => Math.abs(y - chart[i])));
    check(gap < 0.05, `the chart is ${gap.toFixed(2)} away from the land in the picture`);

    await turnTheView(visit);
  },

  async "toon-cel-shading"(visit) {
    const { page, panel, picture } = visit;
    const slider = panel.locator("[data-param=layers]").getByRole("slider");
    const base = [200, 74, 50].map((channel) => ((channel / 255 + 0.055) / 1.055) ** 2.4);
    await slider.press("Home");
    for (let layers = 2; layers <= 6; layers++) {
      const shades = Array.from({ length: layers }, (_, i) =>
        base.map((channel) => 255 * (channel * (0.3 + (0.7 * i) / (layers - 1))) ** (1 / 2.2)),
      );
      const near = (shade) => (...rgb) => rgb.every((channel, k) => Math.abs(channel - shade[k]) < 2);
      const seen = await shares(page, picture, shades.map(near));
      const found = seen.filter((share) => share > 0.001).length;
      check(found === layers, `${layers} layers show ${found} shades`);
      await slider.press("ArrowRight");
    }
    await turnTheView(visit);
  },

  async "phong-attenuation"({ picture }) {
    const before = await picture.screenshot();
    await until(async () => !(await picture.screenshot()).equals(before), "the lamp does not move");
  },

  async "cubemap-skybox"(visit) {
    const side = visit.stage.getByRole("button", { name: "Look at +X" });
    await visit.redraws(() => side.click());
    const marked = async () => (await side.getAttribute("aria-pressed")) === "true";
    await until(marked, "+X is not marked as the side in view");
    await turnTheView(visit);
  },

  async glassmorphism({ page, stage }) {
    const pane = stage.getByTestId("glass-pane");
    const before = await pane.boundingBox();
    await drag(page, pane, -70, 30);
    const after = await pane.boundingBox();
    check(Math.round(after.x - before.x) === -70, `the pane moved ${after.x - before.x}px, not -70`);
  },

  async skeuomorphism({ page, stage }) {
    const play = stage.getByRole("button", { name: "Play" });
    await play.click();
    check((await play.getAttribute("aria-pressed")) === "true", "Play does not stay down");
    await drag(page, stage.getByTestId("skeuo-knob"), 0, -40);
    check((await stage.getByRole("slider", { name: "Volume 6" }).count()) === 0, "the knob does not turn");
  },

  async isometric({ page, picture, rewrites, redraws }) {
    await redraws(() => page.getByRole("application").press("ArrowRight"));
    await redraws(() => page.getByRole("application").press("Enter"));
    const box = await picture.boundingBox();
    await redraws(() => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2));
    await rewrites(() => page.getByRole("radio", { name: "Perspective" }).click());
  },

  "low-poly": turnTheView,

  async "spring-physics"({ page, stage }) {
    const block = stage.getByTestId("spring-block");
    const at = async () => (await block.boundingBox()).x;
    await page.waitForTimeout(500);
    const before = await at();
    await stage.getByRole("button", { name: "Send it across" }).click();
    await until(async () => Math.abs((await at()) - before) > 60, "the block stays where it is");
  },

  async "easing-curve"({ page, stage, rewrites }) {
    await rewrites(() => drag(page, stage.getByTestId("easing-handle-1"), 40, -30));
    await stage.getByRole("button", { name: "Pause" }).click();
    await stage.getByRole("button", { name: "Play" }).waitFor();
  },
};

async function workTerm(id, page) {
  await page.setViewportSize(DESKTOP);
  const controls = await workControls(id, page);

  const visit = await open(page, id, "no-preference");
  const name = await page.locator("nav [aria-current=page] span").first().textContent();
  check((await page.locator("h2").textContent()) === name, "the heading is not the term");
  check((await page.title()) === `${name} · FieldGuide`, `the tab says "${await page.title()}"`);
  await checkLayout(page, "on a desktop");
  await checkPicture(page);
  check(BY_HAND[id], "it has no step in BY_HAND yet");
  await BY_HAND[id](visit);
  await page.screenshot({ path: path.join(SHOTS, `${id}.png`) });

  await page.setViewportSize(PHONE);
  await checkLayout(page, "on a phone");
  return `${controls} controls`;
}

async function workShell(_, page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "wireframe", "no-preference");
  const menu = page.getByRole("navigation", { name: "Specimen list" });
  const box = await menu.boundingBox();
  const list = await menu.getByRole("list").boundingBox();
  check(box.y + box.height - (list.y + list.height) < 16, "the menu box is taller than its list");

  await page.getByLabel("Search specimens").fill("skybox");
  await menu.getByRole("link", { name: /Cubemap Skybox/ }).click();
  await page.getByRole("heading", { name: "Cubemap Skybox" }).waitFor();
  await page.goBack();
  await page.getByRole("heading", { name: "Wireframe" }).waitFor();

  await page.getByRole("button", { name: "Copy prompt" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  check(copied === (await page.getByTestId("prompt").textContent()), "it copies something else");

  const paper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const before = await paper();
  await page.getByRole("button", { name: /^Switch to/ }).click();
  await until(async () => (await paper()) !== before, "the theme button does nothing");

  await page.goto(`${BASE}/t/nothing-here`);
  await page.getByText("No specimen named nothing-here").waitFor();
  return "search, history, copy, theme";
}

// One window each. Tabs that share a window take turns being drawn, which makes them slow.
async function openWindow(browser) {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  context.setDefaultTimeout(10_000);
  // The app has to work without the rest of the web. A request that fails ends up in the console.
  await context.route(({ origin }) => origin !== new URL(BASE).origin, (route) => route.abort());
  // Keeps the source of every shader, so a check can run the page's own math.
  await context.addInitScript(() => {
    const { shaderSource } = WebGL2RenderingContext.prototype;
    window.shaders = [];
    WebGL2RenderingContext.prototype.shaderSource = function (shader, text) {
      window.shaders.push(text);
      shaderSource.call(this, shader, text);
    };
  });
  return context;
}

async function findTerms(context) {
  const page = await context.newPage();
  await page.goto(BASE);
  const links = page.locator("nav[aria-label='Specimen list'] a");
  await links.first().waitFor();
  const ids = await links.evaluateAll((all) => all.map((link) => link.pathname.split("/").pop()));
  await page.close();
  return ids;
}

await mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [...GRAPHICS, "--ignore-gpu-blocklist"],
});
const windows = await Promise.all(Array.from({ length: WINDOWS }, () => openWindow(browser)));

const started = Date.now();
const jobs = [["the app itself", workShell], ...(await findTerms(windows[0])).map((id) => [id, workTerm])];
const queue = ONLY ? jobs.filter(([id]) => ONLY.includes(id)) : [...jobs];
let failures = 0;

async function runJobs(context) {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [id, work] = job;
    const page = await context.newPage();
    const complaints = [];
    page.on("console", (message) => {
      if (!["error", "warning"].includes(message.type())) return;
      // Motion points out that the test asked for less motion.
      if (!message.text().startsWith("You have Reduced Motion enabled")) complaints.push(message.text());
    });
    page.on("pageerror", (error) => complaints.push(error.message));
    const clock = Date.now();
    try {
      const summary = await work(id, page);
      check(complaints.length === 0, `the console says: ${complaints.join(" | ")}`);
      console.log(`ok    ${id} (${summary}, ${((Date.now() - clock) / 1000).toFixed(1)}s)`);
    } catch (error) {
      failures++;
      const shot = path.join(SHOTS, `${id}-failed.png`);
      await page.screenshot({ path: shot }).catch(() => {});
      console.error(`FAIL  ${id}: ${error.message.split("\n")[0]}\n      ${shot}`);
    }
    await page.close();
  }
}

await Promise.all(windows.map(runJobs));
console.log(`${failures === 0 ? "All good" : `${failures} failed`} in ${Math.round((Date.now() - started) / 1000)}s`);
// Leaving also stops Chrome. Closing it first can take half a minute on Windows.
process.exit(failures === 0 ? 0 : 1);
