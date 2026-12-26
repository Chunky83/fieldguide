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
// The narrowest window that still has the menu on the left, which leaves the least room for a demo.
const LAPTOP = { width: 1024, height: 900 };
const PHONE = { width: 390, height: 844 };
// An A4 sheet on its side, less the margins that Chrome gives it.
const SHEET = { width: 1046, height: 717 };
const MARGIN = { top: "0.4in", right: "0.4in", bottom: "0.4in", left: "0.4in" };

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
  "input-buffering speed",
  "hitstop speed",
  "impact-frame speed",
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
    return stage?.firstElementChild && !/Loading the demo/.test(stage.textContent);
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise(requestAnimationFrame);
    // Three.js signs its canvas once it can draw.
    const canvas = document.querySelector("[data-testid=stage] [aria-roledescription='3D view'] canvas");
    for (let i = 0; canvas && !canvas.dataset.engine; i++) {
      if (i > 600) throw new Error("the 3D view never starts");
      await frame();
    }
    for (let i = 0; i < 3; i++) await frame();
  });

  const stage = page.getByTestId("stage");
  // Some pages have more canvases below the main one.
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
  await page.setViewportSize(LAPTOP);
  await checkText(page, "on a small laptop");
  await page.setViewportSize(DESKTOP);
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
      const hint = `If it only shows in motion, add "${id} ${param}" to NOT_AT_REST`;
      await until(async () => !(await atRest()), `${param} does not change the picture. ${hint}`);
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

// Runs in the page. Finds text that its box cuts off, and text that lies on other text.
function crowdedText() {
  const main = document.querySelector("main");
  const nodes = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  const lines = [];
  const found = new Set();
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const text = node.data.trim();
    const shows = node.parentElement.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    if (!text || !shows || node.parentElement.closest("svg, pre")) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const { left, right, top, bottom } of range.getClientRects()) {
      const line = { node, text, left, right, top, bottom };
      for (let box = node.parentElement; box !== main; box = box.parentElement) {
        if (getComputedStyle(box).overflowX === "visible") continue;
        const edge = box.getBoundingClientRect();
        const inside = Math.min(right, edge.right) - Math.max(left, edge.left);
        if (edge.width > 2 && inside < right - left - 1) found.add(`"${text}" is cut off`);
        for (const side of ["left", "top"]) line[side] = Math.max(line[side], edge[side]);
        for (const side of ["right", "bottom"]) line[side] = Math.min(line[side], edge[side]);
      }
      if (line.right - line.left > 2 && line.bottom - line.top > 2) lines.push(line);
    }
  }
  for (const [i, one] of lines.entries()) {
    for (const other of lines.slice(i + 1)) {
      const wide = Math.min(one.right, other.right) - Math.max(one.left, other.left);
      const high = Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top);
      if (one.node !== other.node && wide > 2 && high > 4) found.add(`"${one.text}" lies on "${other.text}"`);
    }
  }
  return [...found];
}

async function checkText(page, when) {
  let problems = await page.evaluate(crowdedText);
  // A demo that measures its own width needs a moment after the window has changed.
  for (let tries = 0; tries < 10 && problems.length > 0; tries++) {
    await page.waitForTimeout(50);
    problems = await page.evaluate(crowdedText);
  }
  check(problems.length === 0, `${when}: ${problems.join(", ")}`);
}

const sourcesOf = (page) =>
  page.locator("main section").filter({ has: page.getByRole("heading", { name: "Sources", exact: true }) });

async function checkSources(page, when) {
  const links = await sourcesOf(page)
    .getByRole("link")
    .evaluateAll((nodes) =>
      nodes.map((node) => {
        const arrow = node.querySelector("svg");
        const word = arrow.previousSibling;
        const end = document.createRange();
        end.setStart(word, word.length - 1);
        end.setEnd(word, word.length);
        return {
          name: node.textContent.replace(", opens in a new tab", ""),
          href: node.getAttribute("href"),
          apart: node.target === "_blank" && ["noopener", "noreferrer"].every((rel) => node.relList.contains(rel)),
          alone: arrow.getBoundingClientRect().top >= end.getBoundingClientRect().bottom,
        };
      }),
    );
  check(links.length >= 1 && links.length <= 3, `${when} it lists ${links.length} sources`);
  for (const { name, href, apart, alone } of links) {
    check(/^https:\/\/[^/]+\//.test(href), `${when} the source "${name}" leads to ${href}`);
    check(apart, `${when} the source "${name}" does not open apart from the app`);
    check(!alone, `${when} the arrow of the source "${name}" stands on a line of its own`);
  }
  for (const { name, href } of links) {
    const shown = await sourcesOf(page).getByText(href, { exact: true }).isVisible();
    check(!shown, `${when} the source "${name}" shows its address, which is for paper`);
  }
}

function luminance(red, green, blue) {
  const [r, g, b] = [red, green, blue].map((level) => {
    const share = level / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// A focus mark has to stand out 3:1 from what was there before it, says WCAG.
async function markSides(page, link) {
  const ROOM = 8;
  await page.mouse.move(0, 0);
  await page.keyboard.press("Tab");
  await page.evaluate(() => document.activeElement.blur());
  await link.scrollIntoViewIfNeeded();
  const box = await link.boundingBox();
  check(box.height < 30, "the source looked at takes two lines, so its focus mark is no plain box");
  const clip = { x: box.x - ROOM, y: box.y - ROOM, width: box.width + 2 * ROOM, height: box.height + 2 * ROOM };
  // Colors fade in, the mark's own included, so each picture waits until nothing moves.
  const around = { screenshot: () => page.screenshot({ clip }) };
  const plain = await still(around);
  await link.evaluate((node) => node.focus({ preventScroll: true }));
  const marked = await still(around);
  const [before, after] = await Promise.all(
    [plain, marked].map((png) => sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true })),
  );
  const { width, height } = after.info;
  const edge = Math.round((ROOM * width) / clip.width);
  const sides = { left: 0, right: 0, top: 0, bottom: 0 };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 3;
      const was = luminance(before.data[i], before.data[i + 1], before.data[i + 2]);
      const is = luminance(after.data[i], after.data[i + 1], after.data[i + 2]);
      if ((Math.max(was, is) + 0.05) / (Math.min(was, is) + 0.05) < 3) continue;
      if (x < edge) sides.left += 1;
      if (x >= width - edge) sides.right += 1;
      if (y < edge) sides.top += 1;
      if (y >= height - edge) sides.bottom += 1;
    }
  }
  const tall = height - 2 * edge;
  const wide = width - 2 * edge;
  return { left: sides.left / tall, right: sides.right / tall, top: sides.top / wide, bottom: sides.bottom / wide };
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

// An open popup lies above everything, so one that outlives its button would hang over the header.
async function closesOutOfSight(page, button, name) {
  await page.setViewportSize({ width: 1280, height: 640 });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  const popups = async () => page.locator(":popover-open").count();
  await until(async () => (await popups()) === 1, `${name} does not open`);
  await page.locator("main").hover({ position: { x: 200, y: 200 } });
  const top = () => page.evaluate(() => window.scroller().scrollTop);
  const turn = async (by) => {
    const to = (await top()) + by;
    await page.mouse.wheel(0, by);
    const there = async () => Math.abs((await top()) - to) < 1;
    await until(there, `with ${name} open the wheel does not take the page to ${to}px`);
    // Whatever would close the popup or pull the page back has had its turn by then.
    await page.waitForTimeout(200);
    check(await there(), `after a turn of the wheel ${name} pulls the page from ${to}px to ${await top()}px`);
  };
  const bottom = () => button.evaluate((node) => Math.round(node.getBoundingClientRect().bottom));
  const edge = await page.evaluate(() => Math.round(window.scroller().getBoundingClientRect().top));
  await turn((await bottom()) - edge - 12);
  check((await popups()) === 1, `${name} closes while its button is still partly in sight`);
  // Far enough for a popup that is still open to reach the theme button.
  const away = (await bottom()) + 4;
  await turn(away);
  check((await popups()) === 0, `${name} stays open after its button left the page`);
  const theme = page.getByRole("button", { name: /^Switch to/ });
  const free = await theme.evaluate((node) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });
  check(free, `${name} lies over the theme button`);
  const back = await button.evaluate((node) => node === document.activeElement);
  check(back, `the focus does not go back to the button of ${name}`);

  // The button has the focus out of sight. A key that opens the popup brings both back.
  await page.keyboard.press("Enter");
  await until(async () => (await popups()) === 1, `${name} does not open again from the keyboard`);
  await until(async () => (await bottom()) > edge, `${name} opens with its button out of sight`);
  await page.keyboard.press("Escape");
  await until(async () => (await popups()) === 0, `Escape does not close ${name}`);
  await page.evaluate(() => window.scroller().scrollTo(0, 0));

  // A low window scrolls as a whole. Made bigger with the popup open, it gets the box only then.
  await page.setViewportSize({ width: 1280, height: 460 });
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await until(async () => (await popups()) === 1, `${name} does not open in a low window`);
  await page.setViewportSize({ width: 1280, height: 640 });
  await until(async () => (await bottom()) > edge, `${name} has its button out of sight in the bigger window`);
  check((await popups()) === 1, `${name} closes when the window is made bigger`);
  await page.locator("main").hover({ position: { x: 200, y: 200 } });
  await turn((await bottom()) + 4);
  check((await popups()) === 0, `${name} stays open after its button left a window that was made bigger`);
  await page.evaluate(() => window.scroller().scrollTo(0, 0));
  await page.setViewportSize(DESKTOP);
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

// Chrome's remote control is the only way to send a pen: the same events as a mouse, marked as a pen.
async function penDrag(page, target, right, down) {
  const box = await target.boundingBox();
  check(box, "nothing to drag");
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  const chrome = await page.context().newCDPSession(page);
  const send = (type, left, top, buttons) => {
    const moved = type === "mouseMoved";
    const button = moved && !buttons ? "none" : "left";
    const event = { type, x: left, y: top, button, buttons, clickCount: moved ? 0 : 1, pointerType: "pen" };
    return chrome.send("Input.dispatchMouseEvent", event);
  };
  await send("mouseMoved", x, y, 0);
  await send("mousePressed", x, y, 1);
  await send("mouseMoved", x + right / 2, y + down / 2, 1);
  await send("mouseMoved", x + right, y + down, 1);
  await send("mouseReleased", x + right, y + down, 0);
  await chrome.detach();
}

// A view that was let go glides on for a while, and longest where software draws it. Reset ends that.
async function turnAndReset(page, picture, turns) {
  const reset = page.getByRole("button", { name: "Reset" });
  await reset.click();
  const home = await still(picture);
  const atHome = async () => looksSame(await picture.screenshot(), home);
  for (const [how, turn] of turns) {
    await turn();
    await until(async () => !(await atHome()), `${how} does not turn the picture`);
    await reset.click();
    await until(atHome, `Reset right after ${how} leaves the view turned`);
  }
}

async function turnTheView({ page, picture }) {
  await turnAndReset(page, picture, [
    ["a drag", () => drag(page, picture, 90, 20)],
    // Straight up or down and shorter than the stretch a finger is read over: from a finger it would
    // be the start of a scroll, and a mouse or a pen turns the picture from its first pixel.
    ["a short drag", () => drag(page, picture, 0, -10)],
    ["a pen", () => penDrag(page, picture, 0, 10)],
    ["ArrowLeft", () => page.getByRole("application").press("ArrowLeft")],
  ]);
}

// The two tallest pictures give way in a short window, and still show whole before any scrolling.
async function fitsShortWindow({ page, picture }) {
  const measure = () =>
    picture.evaluate((canvas) => {
      window.scroller().scrollTo(0, 0);
      // Three.js gives the canvas its new size a little later. The box around it has it already.
      const { bottom, height } = canvas.parentElement.getBoundingClientRect();
      return { hidden: Math.round(bottom - window.floor()), height: Math.round(height) };
    });
  await page.setViewportSize({ width: 1280, height: 720 });
  const short = await measure();
  check(short.hidden <= 0, `at 1280 by 720 the window hides ${short.hidden}px of the picture`);
  await page.setViewportSize(DESKTOP);
  const tall = await measure();
  const grown = tall.height - short.height;
  check(grown > 100, `a tall window makes the picture only ${grown}px taller than a short one`);
}

// The drawing is a web page of its own in a frame. It has to look, scroll and hand on the keys like a part of this one.
async function checkDrawing(page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  const tab = page.getByRole("tab", { name: "Illustration" });
  await tab.click();
  const box = page.getByTitle("Illustration");
  await box.waitFor();
  const look = () =>
    box.evaluate((frame) => {
      const { documentElement: root, body } = frame.contentDocument;
      return {
        paper: getComputedStyle(body).backgroundColor,
        words: body.innerText,
        wide: root.scrollWidth - root.clientWidth,
        short: Math.round(body.getBoundingClientRect().height) - frame.clientHeight,
      };
    });
  const whole = async (when) => {
    await until(async () => {
      const { short, words } = await look();
      return Math.abs(short) < 2 && words.length > 100;
    }, `${when} the frame is not as tall as its drawing`);
    const { wide, words } = await look();
    check(wide <= 0, `${when} the drawing is ${wide}px too wide`);
    const junk = words.match(/\bNaN\b|\bundefined\b|\[object \w+\]/);
    check(!junk, `${when} the drawing says ${junk}`);
  };
  await whole("on a desktop");

  const theme = page.getByRole("button", { name: /^Switch to/ });
  const { paper } = await look();
  for (const same of [false, true]) {
    await theme.click();
    await until(async () => ((await look()).paper === paper) === same, "the drawing does not follow the theme");
  }

  const top = () => page.evaluate(() => window.scroller().scrollTop);
  const home = () => page.evaluate(() => window.scroller().scrollTo(0, 0));
  await box.hover({ position: { x: 20, y: 20 } });
  await page.mouse.wheel(0, 120);
  await until(async () => (await top()) > 0, "the wheel over the drawing does not scroll the page");
  await home();

  const inside = () => box.evaluate((frame) => frame === document.activeElement);
  await tab.focus();
  for (const [key, way] of [["Tab", "in"], ["Shift+Tab", "back out"]]) {
    let stops = 0;
    while ((await inside()) !== (key === "Tab") && stops++ < 6) await page.keyboard.press(key);
    check((await inside()) === (key === "Tab"), `${key} does not lead ${way} of the drawing`);
  }
  await page.keyboard.press("Tab");
  let stops = 0;
  while ((await inside()) && stops++ < 80) await page.keyboard.press("Tab");
  check(!(await inside()), "Tab never leaves the drawing");

  await page.emulateMedia({ media: "print" });
  const said = await page.getByText("This drawing moves, so it only shows on a screen.").isVisible();
  check(said && !(await box.isVisible()), "on paper the drawing is there, cut off and in the colors of the screen");
  await page.emulateMedia({ media: null });

  await page.setViewportSize(PHONE);
  await whole("on a phone");
  await page.setViewportSize(DESKTOP);
}

const BY_HAND = {
  async wireframe({ stage, rewrites }) {
    await rewrites(() => stage.getByTestId("wireframe-chart").click());
  },

  async "visual-hierarchy"({ page, panel, redraws }) {
    await redraws(() => panel.getByRole("radio", { name: "Everything shouts" }).click());
    check((await page.getByTestId("verdict").getAttribute("data-ok")) === "false", "shouting passes");
  },

  async "type-scale"({ page, stage, panel }) {
    await stage.getByRole("button", { name: "Copy as CSS" }).press("Enter");
    await stage.getByRole("button", { name: "Copied" }).waitFor();
    const css = await page.evaluate(() => navigator.clipboard.readText());
    check(css.includes("--text-body: 1rem;"), `it copied "${css}"`);
    for (const name of ["Editorial", "Too flat"]) await panel.getByRole("radio", { name }).click();
    await page.getByText("H3 and Body are only 2 px apart").waitFor();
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

  async "skeleton-screen"({ stage, panel }) {
    const card = stage.getByTestId("skeleton-card");
    const state = (name) => stage.getByRole("radio", { name }).click();
    // The caption has to agree with where the browser puts the gray bar and then the real button.
    const top = (layer) =>
      card.evaluate(
        (node, name) => node.querySelector(`[data-layer=${name}] [data-part=button]`).offsetTop,
        layer,
      );
    await panel.getByRole("radio", { name: "Rough blocks" }).click();
    const moved = (await top("content")) - (await top("skeleton"));
    await stage.getByText(`The content moves ${moved} px when it arrives.`).waitFor();
    await state("Loaded");
    await stage.locator("[data-phase=loaded]").waitFor();
    await card.getByRole("button", { name: "Save post" }).click();
    await card.getByRole("button", { name: "Save post", pressed: true }).waitFor();
    await state("Loading");
    await stage.locator("[data-phase=loading]").waitFor();
    await panel.getByRole("radio", { name: "Match the content" }).click();
    await stage.getByText("Nothing moves when the content arrives.").waitFor();
    // However long the wait is, it ends loaded.
    const again = stage.getByRole("button", { name: "Load again" });
    await again.press("Enter");
    await stage.locator("[data-phase=loaded]").waitFor();
    for (const name of ["Pulse", "Shimmer"]) {
      await panel.getByRole("radio", { name }).click();
      // The movement ends with the wait, so one call starts the wait and looks.
      const moves = () =>
        again.evaluate(async (button, wanted) => {
          button.click();
          await new Promise(requestAnimationFrame);
          const running = document.querySelector("[data-testid=stage]").getAnimations({ subtree: true });
          return running.some((one) => one.animationName === wanted && one.playState === "running");
        }, `skeleton-${name.toLowerCase()}`);
      await until(moves, `with ${name}, nothing on the skeleton moves while the page loads`);
    }
    await stage.locator("[data-phase=loaded]").waitFor();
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

  async "empty-state"({ page, stage, panel }) {
    const start = stage.getByRole("button", { name: "New project" });
    const list = stage.getByRole("list", { name: "Projects" });
    const over = stage.getByRole("button", { name: "Start over" });
    await start.click();
    await list.getByText("Untitled project").waitFor();
    await over.click();
    await list.waitFor({ state: "detached" });
    // The button that was pressed goes away each time, so the keyboard has to be handed on.
    await start.press("Enter");
    await list.waitFor();
    check(await over.evaluate((node) => node === document.activeElement), "Start over does not get the focus");
    await page.keyboard.press("Enter");
    await list.waitFor({ state: "detached" });
    check(await start.evaluate((node) => node === document.activeElement), "the main button does not get the focus");

    await start.click();
    await list.waitFor();
    await panel.getByRole("radio", { name: "No results" }).click();
    const clear = stage.getByRole("button", { name: "Clear filters" });
    await clear.waitFor();
    // Settings that return to what they were must not bring the filled list back.
    await panel.getByRole("radio", { name: "First use" }).click();
    await start.waitFor();
    await panel.getByRole("radio", { name: "No results" }).click();
    await stage.getByText("Active only").waitFor();
    await clear.click();
    await list.getByText("Website redesign").waitFor();
    check((await stage.getByText(/^(zebra|Active only)$/).count()) === 0, "Clear filters leaves a filter on");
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

  async "progressive-disclosure"({ page, stage, panel }) {
    const rows = stage.getByTestId("disclosure-row");
    const shows = (count) => until(async () => (await rows.count()) === count, `it does not show ${count} options`);
    await shows(3);
    const advanced = stage.getByRole("button", { name: /^Advanced/ });
    await advanced.press("Enter");
    await shows(10);
    await advanced.click();
    await shows(3);
    await advanced.click();
    await shows(10);
    await panel.getByRole("radio", { name: "Too hidden" }).click();
    await shows(1);
    await panel.getByRole("radio", { name: "Simple first" }).click();
    await shows(3);
    await closesOutOfSight(page, rows.first().getByRole("combobox"), "the list of the first option");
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

  async "input-buffering"({ stage, panel }) {
    const tally = stage.getByTestId("input-buffer-tally");
    await panel.getByRole("radio", { name: "Full speed" }).click();
    // A press can come after the one jump of a drop, so press until one is judged.
    const presses = async (press, how) => {
      const before = await tally.textContent();
      await until(async () => {
        await press();
        return (await tally.textContent()) !== before;
      }, `${how} never reaches the tally`);
    };
    await presses(() => stage.getByRole("button", { name: "Jump" }).click(), "the Jump button");
    // A press still in the air would change the tally later, so let that drop land first.
    await stage.locator("[data-phase=landed]").waitFor();
    await stage.locator("[data-phase=falling]").waitFor();
    await presses(() => stage.getByRole("application").press("w"), "the W key");
  },

  async hitstop({ stage, panel }) {
    const demo = stage.getByTestId("hitstop-demo");
    const hits = async () => Number(await demo.getAttribute("data-hits"));
    // One call swings the mallet and follows it: how long it stands still once it has landed,
    // and whether the petals in the air drift on in the meantime.
    const heavyHit = () =>
      stage.getByRole("button", { name: "Heavy hit" }).evaluate((button) => {
        const demo = button.closest("[data-testid=hitstop-demo]");
        const at = (part) => demo.querySelector(`[data-testid=hitstop-${part}]`).getAttribute("transform");
        const before = demo.dataset.hits;
        button.click();
        return new Promise((resolve, reject) => {
          const end = performance.now() + 6000;
          let landed = null;
          let drifts = false;
          requestAnimationFrame(function look(now) {
            if (now > end) return reject(new Error("the heavy hit never lands"));
            if (demo.dataset.hits !== before) {
              landed ??= { now, mallet: at("mallet"), petal: at("petal") };
              if (at("mallet") !== landed.mallet) return resolve({ still: now - landed.now, drifts });
              drifts ||= at("petal") !== landed.petal;
            }
            requestAnimationFrame(look);
          });
        });
      });
    const over = () => stage.locator(".hitstop-now").waitFor({ state: "detached" });

    await stage.getByRole("button", { name: "Light hit" }).click();
    await until(async () => (await hits()) === 1, "a click does not land a hit");
    await over();
    check((await hits()) === 1, `one click lands ${await hits()} hits`);

    const { still, drifts } = await heavyHit();
    check(drifts, "the petals stop in the air together with the mallet");
    await over();
    await panel.getByRole("radio", { name: "Whole picture" }).click();
    check(!(await heavyHit()).drifts, "with the whole picture stopped, the petals drift on");
    await over();
    await panel.getByRole("radio", { name: "None" }).click();
    const none = await heavyHit();
    const longer = Math.round(still - none.still);
    check(longer > 80, `a stop of 160 ms holds the mallet only ${longer} ms longer than none`);
  },

  async "information-scent"({ page, stage, rewrites }) {
    const site = stage.getByTestId("scent-site");
    const link = (name, exact = false) => site.getByRole("button", { name, exact });
    const height = async () => Math.round((await site.boundingBox()).height);
    // Here the lines under the links wrap.
    await page.setViewportSize(LAPTOP);
    const tall = await height();
    await link("Orders and delivery").press("Enter");
    // The link that was pressed is gone together with its list.
    const focused = await page.evaluate(() => document.activeElement.textContent);
    check(focused === "Orders and delivery", `after a link the focus is on "${focused.slice(0, 40)}"`);
    await link("Back", true).click();
    await link("Returns and refunds").click();
    await checkText(page, "one page into the help center");
    await link("Send a pair back").click();
    await stage.getByText("Found with 4 clicks. 2 would do.").waitFor();
    check((await height()) === tall, `the help page is ${tall}px tall at first and ${await height()}px at the end`);
    await rewrites(() => link("Now with vague names").click());
    await link("Solutions").waitFor();
    await stage.getByTestId("scent-clicks").getByText("4 clicks").waitFor();
  },

  async "graceful-degradation"({ page, stage, panel, redraws }) {
    const part = (name) => stage.getByTestId(`degradation-${name}`);
    await part("booking").getByRole("button", { name: "Copy the number" }).press("Enter");
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    check(copied === "01 555 0143", `it copied "${copied}"`);

    await panel.getByRole("radio", { name: "All is well" }).click();
    const guests = part("booking").getByRole("combobox");
    await guests.press("Enter");
    await page.getByRole("option", { name: "4 guests" }).click();
    await part("booking").getByRole("radio", { name: "20:00" }).click();
    await part("booking").getByRole("button", { name: "Book a table" }).click();
    await part("booking").getByText("Booked: 4 guests at 20:00").waitFor();
    const closer = part("map").getByRole("button", { name: "Zoom in" });
    await closer.focus();
    for (const key of ["Enter", "Space"]) await redraws(() => page.keyboard.press(key));
    const stays = await closer.evaluate((node) => node === document.activeElement);
    check(stays, "as near as the map goes, Zoom in loses the focus");

    // Whatever breaks, the page has to keep its place, or everything below it would jump.
    const below = async () => {
      const site = await stage.getByRole("article").boundingBox();
      const jobs = await stage.getByRole("region", { name: "What a guest can still do" }).boundingBox();
      return jobs.y - site.y;
    };
    for (const size of [LAPTOP, DESKTOP]) {
      await page.setViewportSize(size);
      const from = await below();
      for (const name of ["Everything is down", "No plan", "One bad day", "All is well"]) {
        await panel.getByRole("radio", { name }).click();
        const moved = Math.round((await below()) - from);
        const where = `${size.width}px wide, with "${name}"`;
        check(Math.abs(moved) <= 24, `${where}, everything below the page moves by ${moved}px`);
        await checkText(page, where);
      }
    }
    await closesOutOfSight(page, guests, "the list of guests");
  },

  async "perceived-latency"({ page, stage, panel }) {
    const side = (name) => stage.getByTestId(`latency-${name}`);
    await page.setViewportSize(LAPTOP);
    await panel.getByRole("radio", { name: "Keeps talking" }).click();
    // Both sides show the same search, so one call starts it and follows both to the end.
    const search = stage.evaluate((node) => {
      const [yours, silent] = ["yours", "silent"].map((name) => node.querySelector(`[data-testid=latency-${name}]`));
      const flights = (card) => card.querySelectorAll("li button").length;
      const chart = () => Math.round(node.querySelector("figure").getBoundingClientRect().top);
      const from = chart();
      const seen = { jumps: 0 };
      yours.querySelector("button").click();
      return new Promise((resolve) => {
        requestAnimationFrame(function look(now) {
          if (flights(yours) > 0) seen.first ??= now;
          if (flights(yours) === 4) seen.yours ??= now;
          if (flights(silent) > 0) seen.silent ??= now;
          seen.jumps = Math.max(seen.jumps, Math.abs(chart() - from));
          if (seen.yours && seen.silent) resolve(seen);
          else requestAnimationFrame(look);
        });
      });
    });
    await side("yours").getByRole("button", { name: "Searching…" }).waitFor();
    await side("yours").getByRole("button", { name: "Pick Northline, €142" }).click();
    await stage.getByText(/^You picked Northline\. The silent side stayed empty for another \d\.\d s\.$/).waitFor();
    const { first, yours, silent, jumps } = await search;
    check(yours === silent, `the two sides end ${Math.round(Math.abs(yours - silent))} ms apart`);
    check(silent - first > 3000, `the first flight comes only ${Math.round(silent - first)} ms before the silent side's`);
    check(jumps === 0, `the search moves what is below it by ${jumps}px`);
    await checkText(page, "with every flight there");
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

  async "optimistic-ui"({ page, stage, panel, redraws }) {
    const box = (side, name) => stage.getByTestId(`optimistic-${side}`).getByRole("checkbox", { name });
    const isChecked = async (side, name) => (await box(side, name).getAttribute("aria-checked")) === "true";
    await redraws(() => box("optimistic", "Rename folder").press("Space"));
    check(await isChecked("optimistic", "Rename folder"), "the optimistic box does not check at once");
    await until(() => isChecked("waiting", "Rename folder"), "the waiting box never hears from the server");

    await panel.locator("[data-param=fails]").getByRole("switch").click();
    await box("waiting", "Back up photos").click();
    const retry = (side) =>
      stage.getByTestId(`optimistic-${side}`).getByRole("button", { name: "Try again: Back up photos" });
    for (const side of ["waiting", "optimistic"]) await retry(side).waitFor();
    check(!(await isChecked("optimistic", "Back up photos")), "a refused change stays on screen");

    await panel.locator("[data-param=fails]").getByRole("switch").click();
    await retry("optimistic").press("Enter");
    const focused = await box("optimistic", "Back up photos").evaluate((node) => node === document.activeElement);
    check(focused, "Try again loses the keyboard focus");
    await until(() => isChecked("waiting", "Back up photos"), "Try again does not send the change again");
  },

  async sandbox({ stage, panel }) {
    const live = stage.getByTestId("sandbox-live");
    await panel.getByRole("radio", { name: "Risky idea" }).click();
    await stage.getByTestId("sandbox-draft").getByText("BUY!!!").waitFor();
    check((await live.getByText("BUY!!!").count()) === 0, "a draft reached the live site");
    await stage.getByRole("button", { name: "Publish" }).click();
    await live.getByText("BUY!!!").waitFor();
  },

  async parallax({ page, stage, redraws }) {
    const picture = stage.getByTestId("parallax-picture");
    const pins = () =>
      Promise.all(["mountains", "front"].map((id) => stage.getByTestId(`parallax-pin-${id}`).boundingBox()));
    const [farBefore, nearBefore] = await pins();
    await redraws(() => drag(page, picture, 80, 0));
    const [farAfter, nearAfter] = await pins();
    const [far, near] = [farAfter.x - farBefore.x, nearAfter.x - nearBefore.x];
    check(far > 0 && near > far * 2, `dragging moved the near layer ${near}px and the far one ${far}px`);
    await redraws(() => picture.press("ArrowRight"));
  },

  async "impact-frame"(visit) {
    const { page, stage } = visit;
    const lot = stage.getByTestId("impact-lot");
    for (let press = 0; press < 5; press++) await lot.getByRole("button", { name: "Take a bid" }).click();
    await stage.getByText("New bid: €520.").waitFor();

    // Sells again each time the stamp has just landed. Tells the most flashes within one second.
    const flashes = async () => {
      const starts = await lot.evaluate((node) => {
        const card = node.firstElementChild;
        const sell = [...node.querySelectorAll("button")].at(-1);
        return new Promise((resolve) => {
          const end = performance.now() + 2000;
          const starts = [];
          let [pressed, was] = [0, false];
          requestAnimationFrame(function look(now) {
            if (now - pressed > 230) {
              pressed = now;
              sell.click();
            }
            const is = card.dataset.look !== undefined;
            if (is && !was) starts.push(now);
            was = is;
            if (now < end) requestAnimationFrame(look);
            else resolve(starts);
          });
        });
      });
      const within = (from) => starts.filter((at) => at >= from && at < from + 1000).length;
      return Math.max(0, ...starts.map(within));
    };
    const count = await flashes();
    check(count >= 1, "the stamp lands without a flash");
    check(count <= 3, `the card flashes ${count} times in a second, and more than three can start a seizure`);

    const held = stage.getByRole("button", { name: "Frame 3, impact" });
    await held.focus();
    for (let press = 0; press < 6; press++) await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    check((await held.getAttribute("aria-pressed")) === "true", "a key held down presses again and again");
    const colored = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 24;
    const [color] = await shares(page, lot, [colored]);
    check(color < 0.01, `${Math.round(color * 100)}% of the black and white frame has a color`);
    await held.press("Enter");
    check((await held.getAttribute("aria-pressed")) === "false", "Enter does not let the frame go");

    const calm = await open(page, "impact-frame", "reduce");
    const quiet = await flashes();
    check(quiet === 0, `with less motion asked for, the card still flashes ${quiet} times`);
    await calm.stage.getByText(/^Sold for €420/).waitFor();
  },

  async shader(visit) {
    const { page, stage } = visit;
    await fitsShortWindow(visit);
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
    const home = await still(picture);
    const box = await picture.boundingBox();
    await redraws(() => page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7));
    await redraws(() => page.getByRole("application").press("ArrowLeft"));
    await page.getByRole("button", { name: "Reset" }).click();
    const moved = "Reset leaves the light where it was moved to";
    await until(async () => looksSame(await still(picture), home), moved);
  },

  // The button lies on the picture, so this reads the canvas itself and not a screenshot of it.
  async halftone({ stage, picture }) {
    const swap = stage.getByRole("button", { name: "Show the original" });
    const drawn = () => picture.evaluate((canvas) => canvas.toDataURL());
    const print = await drawn();
    await swap.click();
    await until(async () => (await drawn()) !== print, "Show the original does not change the picture");
    check((await swap.getAttribute("aria-pressed")) === "true", "Show the original does not stay down");
    await swap.press("Enter");
    await until(async () => (await drawn()) === print, "Enter does not bring the halftone back");
  },

  async "pbr-material"(visit) {
    await turnTheView(visit);
    // One page stands for all of them, because every 3D page draws on the same stage.
    const { page, picture } = await open(visit.page, "pbr-material", "reduce");
    await drag(page, picture, 90, 20);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const released = await picture.screenshot();
    check(await looksSame(await still(picture), released), "with less motion asked for, the view still glides on");
  },

  "normal-mapping": turnTheView,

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

    const read = (node) => Number(node.ariaValueNow ?? node.value);
    const setting = (param) => panel.locator(`[data-param=${param}]`).getByRole("slider").evaluate(read);
    const [octaves, scale, height] = [await setting("octaves"), await setting("scale"), await setting("height")];
    const path = await stage.locator("figure path").last().getAttribute("d");
    const chart = path.slice(1).split("L").map((point) => (48 * (100 - point.split(" ")[1])) / 100);
    const land = await page.evaluate(landInShader, { count: chart.length, octaves, scale, height });
    const gap = Math.max(...land.map((y, i) => Math.abs(y - chart[i])));
    check(gap < 0.05, `the chart is ${gap.toFixed(2)} away from the land in the picture`);

    await turnTheView(visit);
  },

  "ambient-occlusion": turnTheView,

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

  async bloom(visit) {
    await fitsShortWindow(visit);
    await turnTheView(visit);
  },

  async "cubemap-skybox"(visit) {
    const side = visit.stage.getByRole("button", { name: "Look at +X" });
    await visit.redraws(() => side.click());
    const marked = async () => (await side.getAttribute("aria-pressed")) === "true";
    await until(marked, "+X is not marked as the side in view");
    await turnTheView(visit);
  },

  async "mesh-gradient"({ page, stage, panel, redraws, rewrites }) {
    const field = () => stage.getByTestId("mesh-canvas").evaluate((node) => node.toDataURL());
    const second = stage.getByRole("button", { name: /^Color 2,/ });
    let before = await field();
    await rewrites(() => redraws(() => drag(page, second, -200, 110)));
    await until(async () => (await field()) !== before, "dragging a dot does not change the gradient");
    const third = stage.getByRole("button", { name: /^Color 3,/ });
    before = await field();
    await redraws(() => third.press("Shift+ArrowRight"));
    await until(async () => (await field()) !== before, "an arrow key does not change the gradient");
    await closesOutOfSight(page, panel.getByRole("button", { name: /^Color 1,/ }), "the color picker");
  },

  async "specular-occlusion"(visit) {
    const { page, stage, panel, picture, redraws } = visit;
    await stage.getByRole("button", { name: "Shader code" }).click();
    const code = await stage.getByTestId("shader-code").textContent();
    // Three.js puts its own code where an #include line was, so look for what is around those lines.
    const runs = await page.evaluate(
      (parts) => window.shaders.some((source) => parts.every((part) => source.includes(part))),
      code.split(/[ \t]*#include <\w+>/),
    );
    check(runs, "the code shown is not what the graphics card runs");
    await checkLayout(page, "with the code open");

    // The multiplier view is plain gray, so it tells what the graphics card keeps of each reflection.
    const slide = (name, key) => redraws(() => panel.getByRole("slider", { name }).press(key));
    const see = async (name) => {
      await redraws(() => panel.getByRole("radio", { name, exact: true }).click());
      return still(picture);
    };
    const middle = async (png, across) => {
      const { width, height } = await sharp(png).metadata();
      const [left, top] = [Math.round(width * across) - 3, Math.round(height / 2) - 3];
      const spot = await sharp(png).extract({ left, top, width: 6, height: 6 }).toBuffer();
      const { channels } = await sharp(spot).stats();
      return channels[0].mean;
    };
    await redraws(() => panel.getByRole("switch", { name: "Show the multiplier" }).click());
    await slide("Roughness", "Home");
    const together = await still(picture);
    const [none, ambient, specular] = await Promise.all([1, 3, 5].map((sixth) => middle(together, sixth / 6)));
    check(none === 255, "with no occlusion the ball is not white");
    check(ambient < specular && specular < none, "the floor facing you is not brighter with specular occlusion");
    const alone = [await see("Ambient"), await see("Specular")];
    check(Math.abs((await middle(alone[0], 0.5)) - ambient) < 4, "the middle copy is not the ambient one");
    check(Math.abs((await middle(alone[1], 0.5)) - specular) < 4, "the right copy is not the specular one");

    // On a rough ball the formula gives back the ambient occlusion, which roughness leaves alone.
    await slide("Roughness", "End");
    check(await looksSame(await still(picture), alone[0]), "on a rough ball the two kinds of occlusion differ");
    await panel.getByRole("radio", { name: "Ambient", exact: true }).click();
    check(await looksSame(await still(picture), alone[0]), "ambient occlusion changes with the roughness");
    await slide("Strength", "Home");
    check((await middle(await still(picture), 0.5)) === 255, "at 0% strength something is still blocked");
    await turnTheView(visit);
  },

  async glassmorphism({ page, stage }) {
    const pane = stage.getByTestId("glass-pane");
    const before = await pane.boundingBox();
    await drag(page, pane, -70, 30);
    const after = await pane.boundingBox();
    check(Math.round(after.x - before.x) === -70, `the pane moved ${after.x - before.x}px, not -70`);
  },

  async neumorphism({ stage, redraws }) {
    const play = stage.getByRole("button", { name: "Play" });
    const pressed = () => play.getAttribute("aria-pressed");
    const sunk = () => play.evaluate((node) => getComputedStyle(node).boxShadow.includes("inset"));
    check(!(await sunk()), "Play does not start raised");
    await redraws(() => play.click());
    check((await pressed()) === "true", "a click does not press Play in");
    await until(sunk, "the shadows of Play do not turn inward");
    await redraws(() => play.press("Space"));
    check((await pressed()) === "false", "Space does not let Play out again");
    await until(async () => !(await sunk()), "the shadows of Play do not turn outward again");
  },

  async skeuomorphism({ page, stage }) {
    const play = stage.getByRole("button", { name: "Play" });
    await play.click();
    check((await play.getAttribute("aria-pressed")) === "true", "Play does not stay down");
    await drag(page, stage.getByTestId("skeuo-knob"), 0, -40);
    check((await stage.getByRole("slider", { name: "Volume 6" }).count()) === 0, "the knob does not turn");
  },

  async "neo-brutalism"({ page, stage, redraws }) {
    const join = stage.getByTestId("brutal-join");
    // Half an email address must not bring up the browser's own warning.
    await stage.getByRole("textbox", { name: "Email address" }).fill("abc");
    await redraws(() => join.click());
    await stage.getByText("You’re in.").waitFor();
    const moved = () => join.locator("[data-face]").evaluate((node) => getComputedStyle(node).translate);
    const down = async () => (await moved()) === "6px 6px";
    await join.focus();
    for (const key of ["Space", "Enter"]) {
      await page.keyboard.down(key);
      await until(down, `${key} does not press the button into its shadow`);
      await page.keyboard.up(key);
      await until(async () => !(await down()), `the button stays down after ${key}`);
    }
    await join.hover();
    await page.mouse.down();
    await until(down, "the pointer does not press the button into its shadow");
    await page.mouse.up();

    // The face leaves the pointer behind here, but the press has to hold and still count.
    const sample = stage.getByTestId("brutal-sample");
    const { x, y } = await sample.boundingBox();
    await page.mouse.move(x + 20, y + 2);
    await page.mouse.down();
    const face = sample.locator("[data-face]");
    await until(
      async () => (await face.evaluate((node) => getComputedStyle(node).translate)) === "6px 6px",
      "a press at the edge does not move the button",
    );
    await page.mouse.move(x + 22, y + 3);
    await page.mouse.up();
    await stage.getByText("Issue 7").waitFor();
  },

  async isometric({ page, picture, rewrites, redraws }) {
    await redraws(() => page.getByRole("application").press("ArrowRight"));
    await redraws(() => page.getByRole("application").press("Enter"));
    const box = await picture.boundingBox();
    await redraws(() => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2));
    await rewrites(() => page.getByRole("radio", { name: "Perspective" }).click());
  },

  async "pixel-art"({ stage, redraws }) {
    const show = stage.getByRole("button", { name: "Show the original" });
    await redraws(() => show.click());
    await redraws(() => show.press("Space"));
  },

  "low-poly": turnTheView,

  voxel: turnTheView,

  async "spring-physics"({ page, stage }) {
    const block = stage.getByTestId("spring-block");
    const at = async () => (await block.boundingBox()).x;
    await page.waitForTimeout(500);
    const before = await at();
    await stage.getByRole("button", { name: "Send it across" }).click();
    await until(async () => Math.abs((await at()) - before) > 60, "the block stays where it is");
  },

  async stagger({ stage }) {
    const items = stage.getByTestId("stagger-items");
    const first = await items.locator("li").first().elementHandle();
    const replay = stage.getByRole("button", { name: "Replay" });
    await replay.click();
    await until(() => first.evaluate((item) => !item.isConnected), "Replay does not play the entrance again");
    // The entrance can be over before Playwright looks, so one call plays it and follows it.
    const leads = () =>
      replay.evaluate((button) => {
        button.click();
        return new Promise((resolve) => {
          const end = performance.now() + 2000;
          let frames = 0;
          requestAnimationFrame(function look() {
            const items = [...document.querySelectorAll("[data-testid=stagger-items] li")];
            const shown = items.map((item) => Number(getComputedStyle(item).opacity));
            const over = ++frames > 60 && performance.now() > end;
            if (shown[0] > shown.at(-1) + 0.5) resolve(true);
            else if (over || shown.every((opacity) => opacity === 1)) resolve(false);
            else requestAnimationFrame(look);
          });
        });
      });
    await until(leads, "after Replay the first item is never ahead of the last one");
    const arrived = (all) => all.every((item) => getComputedStyle(item).opacity === "1");
    await until(() => items.locator("li").evaluateAll(arrived), "an item never arrives");
  },

  async "easing-curve"({ page, stage, rewrites }) {
    await rewrites(() => drag(page, stage.getByTestId("easing-handle-1"), 40, -30));
    await stage.getByRole("button", { name: "Pause" }).click();
    await stage.getByRole("button", { name: "Play" }).waitFor();
  },

  async "squash-and-stretch"({ stage }) {
    const ball = stage.getByTestId("squash-ball");
    // On a busy computer the bounce slows down with the frames, so the time alone is no limit.
    const { travel, bend } = await ball.evaluate(
      (node) =>
        new Promise((resolve) => {
          const end = performance.now() + 2000;
          const bottoms = [];
          let bend = 0;
          (function look() {
            const [cy, rx, ry] = ["cy", "rx", "ry"].map((name) => Number(node.getAttribute(name)));
            bottoms.push(cy + ry);
            bend = Math.max(bend, Math.abs(rx - ry));
            const travel = Math.max(...bottoms) - Math.min(...bottoms);
            const over = performance.now() > end && bottoms.length > 60;
            if (over || (travel > 50 && bend > 5)) resolve({ travel, bend });
            else requestAnimationFrame(look);
          })();
        }),
    );
    check(travel > 50, `the ball does not bounce: its height changes by only ${travel.toFixed(1)}`);
    check(bend > 5, `the ball stays round while it bounces: its two radii differ by only ${bend.toFixed(1)}`);
    await stage.getByRole("button", { name: "Pause" }).click();
    await stage.getByRole("button", { name: "Play", exact: true }).waitFor();
    await stage.getByRole("button", { name: "Play one bounce" }).press("Enter");
    // One bounce ends at the top of the arc, where the ball is round again.
    await stage.locator("[data-testid=squash-scene][data-mode=rest]").waitFor();
    check((await ball.getAttribute("rx")) === (await ball.getAttribute("ry")), "the ball does not end round");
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
  await checkSources(page, "on a desktop");
  check(BY_HAND[id], "it has no step in BY_HAND yet");
  await BY_HAND[id](visit);
  await page.screenshot({ path: path.join(SHOTS, `${id}.png`) });

  await page.setViewportSize(PHONE);
  await checkLayout(page, "on a phone");
  await checkSources(page, "on a phone");
  const drawn = (await page.getByRole("tab", { name: "Illustration" }).count()) > 0;
  if (drawn) await checkDrawing(page);
  return `${controls} controls${drawn ? ", drawing" : ""}`;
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

  const prompt = await page.getByTestId("prompt").textContent();
  await page.getByRole("button", { name: "Copy prompt" }).click();
  check((await page.evaluate(() => navigator.clipboard.readText())) === prompt, "it copies something else");

  // A page served over plain http has no clipboard, and one in a frame may have one that refuses.
  for (const refuses of [false, true]) {
    const how = refuses ? "with a clipboard that refuses" : "without a clipboard";
    await page.getByRole("button", { name: "Copy prompt" }).waitFor();
    await page.evaluate(async (refuses) => {
      window.clipboard ??= navigator.clipboard;
      await window.clipboard.writeText("nothing yet");
      const stand = refuses ? { writeText: () => Promise.reject(new Error("refused")) } : undefined;
      Object.defineProperty(navigator, "clipboard", { value: stand, configurable: true });
    }, refuses);
    await page.getByRole("button", { name: "Copy prompt" }).click();
    await page.getByRole("button", { name: "Copied" }).waitFor();
    check((await page.evaluate(() => window.clipboard.readText())) === prompt, `${how}, it copies something else`);
    const [focused, fields] = await page.evaluate(() => [
      document.activeElement.textContent,
      document.querySelectorAll("textarea[aria-hidden]").length,
    ]);
    check(focused === "Copied", `${how}, the copy takes the focus from its button`);
    check(fields === 0, `${how}, the copy leaves its hidden field in the page`);
  }
  await page.evaluate(() => delete navigator.clipboard);

  // Nothing may fade while the theme changes: the selected term would show the words of one theme
  // on the chip of the other. So from the first frame of the new theme its chip has one color.
  const paper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const look = () =>
    page.evaluate(() => {
      const { color, backgroundColor, colorScheme } = getComputedStyle(document.documentElement);
      return `${color} on ${backgroundColor}, ${colorScheme}`;
    });
  const before = await paper();
  const daylight = await look();
  await page.getByLabel("Search specimens").fill("");
  await menu.locator("[aria-current]").waitFor();
  await page.evaluate(() => {
    const [root, chip] = [document.documentElement, document.querySelector("nav [aria-current]")];
    const was = root.classList.contains("dark");
    window.chips = [];
    const watch = () => {
      if (root.classList.contains("dark") !== was) window.chips.push(getComputedStyle(chip).backgroundColor);
      if (window.chips.length < 30) requestAnimationFrame(watch);
    };
    watch();
  });
  await page.getByRole("button", { name: /^Switch to/ }).click();
  await until(async () => (await paper()) !== before, "the theme button does nothing");
  await page.waitForFunction(() => window.chips.length === 30);
  const chips = new Set(await page.evaluate(() => window.chips));
  check(chips.size === 1, `the selected term fades through ${chips.size} colors when the theme changes`);

  // The theme is saved as dark by now, and a page that loads must never show itself light first.
  await page.addInitScript(() => {
    window.light = 0;
    window.pale = 0;
    let frames = 0;
    const watch = () => {
      const root = document.documentElement;
      if (document.body && !root.classList.contains("dark")) window.light += 1;
      else if (document.body) {
        // The class alone paints nothing: its color may still be on the way.
        const [red, green, blue, solid = 1] = getComputedStyle(root).backgroundColor.match(/[\d.]+/g).map(Number);
        if (solid < 1 || Math.max(red, green, blue) > 60) window.pale += 1;
      }
      if (++frames < 240) requestAnimationFrame(watch);
    };
    watch();
  });
  await page.goto(`${BASE}/t/nothing-here`);
  await page.getByText("No specimen named nothing-here").waitFor();
  const [light, pale] = await page.evaluate(() => [window.light, window.pale]);
  check(light === 0, `with dark saved, a page that loads is light for ${light} frames`);
  check(pale === 0, `with dark saved, a page that loads has no dark background yet for ${pale} frames`);

  // The page box cuts off whatever reaches past its margin, so the focus mark of a link has to fit in there.
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "wireframe", "no-preference");
  const source = sourcesOf(page).getByRole("link").first();
  await page.keyboard.press("Tab");
  await source.focus();
  const mark = await source.evaluate((link) => {
    const style = getComputedStyle(link);
    const frame = document.querySelector("main");
    return {
      shown: link.matches(":focus-visible") && style.outlineStyle !== "none",
      reach: parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset),
      room: link.getBoundingClientRect().left - frame.getBoundingClientRect().left - frame.clientLeft,
    };
  });
  check(mark.shown, "a source that the keyboard reaches shows no focus mark");
  const fits = `reaches ${mark.reach}px out, and the page box cuts it at ${mark.room}px`;
  check(mark.reach <= mark.room, `the focus mark of a source ${fits}`);
  // A mark can be asked for and still not show: no width, no color, or cut off by a box around the link.
  const papers = new Set();
  for (const theme of ["light", "dark"]) {
    await page.getByRole("button", { name: `Switch to ${theme} mode` }).click();
    papers.add(await paper());
    const sides = await markSides(page, source);
    const faint = Object.entries(sides).filter(([, share]) => share < 1);
    const seen = faint.map(([side, share]) => `${side} ${Math.round(share * 100)}%`).join(", ");
    check(faint.length === 0, `in the ${theme} theme the focus mark of a source does not show all around: ${seen}`);
  }
  check(papers.size === 2, "the focus mark of a source was looked at in one theme only");

  // Whoever opens a source keeps their place here, and the site that opens learns nothing about this app.
  await page.getByTestId("panel").getByRole("radio", { name: "Product" }).click();
  const place = () =>
    page.evaluate(() => {
      const prompt = document.querySelector("[data-testid=prompt]").textContent;
      return [location.href, scrollY, document.querySelector("main").scrollTop, prompt].join("\n");
    });
  const outside = await source.getAttribute("href");
  const there = (url) => url.href === outside;
  // No other site may answer in this test, so the page that opens is written here.
  await page.context().route(there, (route) => route.fulfill({ contentType: "text/html", body: "A source" }));
  for (const how of ["the Enter key", "a click"]) {
    await source.focus();
    await source.scrollIntoViewIfNeeded();
    const before = await place();
    const asks = (request) => there(new URL(request.url()));
    const asking = page.context().waitForEvent("request", { predicate: asks, timeout: 5_000 });
    const opening = page.waitForEvent("popup", { timeout: 5_000 });
    const both = Promise.all([asking, opening]).catch(() => [null, null]);
    await (how === "a click" ? source.click() : page.keyboard.press("Enter"));
    const [asked, opened] = await both;
    check(opened, `with ${how}, a source does not open in a tab of its own`);
    await opened.waitForLoadState();
    check(!("referer" in asked.headers()), `with ${how}, a source tells its site where the reader came from`);
    check(await opened.evaluate(() => window.opener === null), `with ${how}, the site of a source can reach back`);
    await opened.close();
    await page.bringToFront();
    check((await place()) === before, `with ${how}, opening a source moves the reader on the page they were on`);
  }
  await page.context().unroute(there);

  // Tab brings a control in at the edge of what scrolls, and its mark needs room there. That is the page's own
  // box in the first window, and the window itself in the two small ones.
  for (const [width, height, id] of [[1280, 720, "wireframe"], [1024, 470, "isometric"], [960, 600, "shader"]]) {
    await page.setViewportSize({ width, height });
    await open(page, id, "no-preference");
    const tight = [];
    let stops = 0;
    for (const key of ["Tab", "Shift+Tab"]) {
      await page.evaluate((down) => {
        const box = window.scroller();
        box.scrollTo(0, down ? 0 : box.scrollHeight);
        const inside = document.querySelectorAll("main a[href], main button, main input, main [tabindex]");
        (down ? document.querySelector("main") : inside[inside.length - 1]).focus({ preventScroll: true });
      }, key === "Tab");
      for (let turn = 0; turn < 80; turn += 1) {
        await page.keyboard.press(key);
        const stop = await page.evaluate(async () => {
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          const control = document.activeElement;
          if (!control.closest("main") || control.matches("main")) return null;
          const { top, bottom } = control.getBoundingClientRect();
          const box = window.scroller();
          const edge = box === document.scrollingElement ? 0 : box.getBoundingClientRect().top + box.clientTop;
          return {
            name: (control.ariaLabel ?? control.textContent).trim().slice(0, 40) || control.outerHTML,
            above: box.scrollTop > 0 ? top - edge : Infinity,
            below: box.scrollTop + box.clientHeight < box.scrollHeight - 1 ? window.floor() - bottom : Infinity,
          };
        });
        if (!stop) break;
        stops += 1;
        const room = Math.min(stop.above, stop.below);
        if (room < 6) tight.push(`"${stop.name}" ${Math.round(room)}px after ${key}`);
      }
    }
    check(stops > 20, `Tab went through ${stops} controls of ${id}, too few to mean much`);
    const where = `on ${id}, ${width} by ${height}`;
    check(tight.length === 0, `${where}, a control has no room for its focus mark: ${tight.join(", ")}`);
  }

  // Paper is white, so a page prints in the light theme whatever is saved, and without the menu.
  await page.setViewportSize(SHEET);
  await open(page, "stagger", "reduce");
  await page.emulateMedia({ media: "print" });
  const printed = await look();
  check(printed === daylight, `with dark saved, a page prints ${printed}, and not ${daylight}`);
  check(!(await menu.isVisible()), "the menu is printed");
  // Nobody can click on paper, so there a source says where it is.
  const onPaper = await sourcesOf(page).getByRole("link").evaluateAll((links) => links.map((link) => link.href));
  check(onPaper.length >= 2, `the page printed here lists ${onPaper.length} sources, too few to tell them apart`);
  for (const address of onPaper) {
    const there = await sourcesOf(page).getByText(address, { exact: true }).isVisible();
    check(there, `on paper the source at ${address} has no address`);
  }
  const arrows = await sourcesOf(page)
    .locator("a svg")
    .evaluateAll((icons) => icons.filter((icon) => getComputedStyle(icon).display !== "none").length);
  check(arrows === 0, `on paper ${arrows} sources keep their arrow`);
  const narrow = await page.evaluate(() => {
    const width = (name) => document.querySelector(name).getBoundingClientRect().width;
    return width("header") - width("main");
  });
  check(narrow === 0, `on paper the page is ${narrow}px narrower than its frame`);
  // Columns the size of a sheet break the page up as paper does, and tell where each piece lands.
  const cut = await page.evaluate(({ width, height }) => {
    const root = document.getElementById("root");
    root.style.cssText = `columns: ${width}px; column-gap: 0; column-fill: auto; height: ${height}px; min-height: 0`;
    const card = document.querySelector("[data-testid=prompt]").closest("section");
    const end = [...card.getClientRects()].at(-1);
    let most = 0;
    for (let box = card.parentElement; box !== root; box = box.parentElement) {
      if (getComputedStyle(box).overflowY === "visible") continue;
      const piece = [...box.getClientRects()].find(({ left, right }) => left <= end.left && end.right <= right);
      most = Math.max(most, end.bottom - (piece?.bottom ?? 0));
    }
    return Math.round(most);
  }, SHEET);
  check(cut === 0, `a sheet on its side loses the last ${cut}px of the prompt`);

  // Chrome lists the fonts of every sheet, so one without any has no word on it.
  await open(page, "bloom", "reduce");
  for (const landscape of [false, true]) {
    const pdf = (await page.pdf({ format: "A4", landscape, margin: MARGIN })).toString("latin1");
    const sheets = pdf.split(/\/Type \/Page\b/).slice(1).map((sheet) => sheet.split("/MediaBox")[0]);
    const empty = sheets.filter((sheet) => !sheet.includes("/Font")).length;
    const way = landscape ? "on its side" : "upright";
    check(sheets.length > 0, `Bloom on A4 ${way} prints no sheet that can be read`);
    check(empty === 0, `Bloom on A4 ${way} prints ${sheets.length} sheets, ${empty} of them empty`);
  }
  await page.emulateMedia({ media: null });
  return "search, history, copy, theme, paper";
}

// A big window keeps the header and the menu where they are, and the page scrolls between them.
async function workFrame(_, page) {
  const top = () => page.evaluate(() => window.scroller().scrollTop);
  const menu = page.getByRole("navigation", { name: "Specimen list" });
  // A key scrolls in an animation, and a jump back to the top does not end one. So each key starts
  // at the top with no focus, and the next step waits until its scrolling is over.
  const fresh = () =>
    page.evaluate(() => {
      const box = window.scroller();
      document.activeElement.blur();
      box.scrollTo(0, 0);
      window.over = new Promise((done) => {
        const heard = () => box.scrollTop > 0 && (box.removeEventListener("scrollend", heard), done());
        box.addEventListener("scrollend", heard);
      });
    });
  const settled = () =>
    page.evaluate(() => Promise.race([window.over, new Promise((late) => setTimeout(late, 4000))]));
  async function wheelOver(target) {
    const box = await target.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 200);
  }

  for (const [width, height] of [[1024, 768], [1280, 800], [1440, 900]]) {
    const size = `${width} by ${height}`;
    await page.setViewportSize({ width, height });
    await open(page, "visual-hierarchy", "reduce");
    const { loose, room } = await page.evaluate(() => {
      const { scrollHeight, clientHeight } = document.scrollingElement;
      const box = window.scroller();
      return { loose: scrollHeight - clientHeight, room: box.scrollHeight - box.clientHeight };
    });
    check(loose === 0, `at ${size} the whole window scrolls, by ${loose}px`);
    check(room > 150, `at ${size} the page has ${room}px to scroll, too little to tell anything`);
    // Spare room next to a taller panel belongs to the prompt. In the stage it is a gray band.
    const band = await page.getByTestId("stage").evaluate((stage) => {
      const gap = stage.getBoundingClientRect().bottom - stage.firstElementChild.getBoundingClientRect().bottom;
      return Math.round(gap - parseFloat(getComputedStyle(stage).paddingBottom));
    });
    check(band <= 0, `at ${size} a band of ${band}px lies between the picture and the prompt`);

    // Nothing has the focus on a page that was just opened, and the keys have to scroll it anyway.
    for (const key of ["PageDown", "Space", "ArrowDown", "End"]) {
      await fresh();
      await page.keyboard.press(key);
      await until(async () => (await top()) > 0, `at ${size}, ${key} on a page with no focus does not scroll it`);
      await settled();
    }

    // A control outside the page keeps the focus and the keys it needs. The others scroll the page.
    const theme = page.getByRole("button", { name: /^Switch to/ });
    await fresh();
    await theme.focus();
    await page.keyboard.press("PageDown");
    await until(async () => (await top()) > 0, `at ${size}, PageDown on the theme button does not scroll the page`);
    const stays = await theme.evaluate((node) => node === document.activeElement);
    check(stays, `at ${size} a scroll key takes the focus away from the theme button`);
    const down = await top();
    await page.getByLabel("Search specimens").focus();
    await page.keyboard.press("Home");
    check((await top()) === down, `at ${size}, Home in the search box scrolls the page`);
    await fresh();

    // In one go, so that nothing else can move the page in between.
    const [header, list, prompt, by] = await page.evaluate(() => {
      const names = ["header", "nav", "[data-testid=prompt]"];
      const top = (name) => document.querySelector(name).getBoundingClientRect().top;
      const before = names.map(top);
      const box = window.scroller();
      const from = box.scrollTop;
      box.scrollBy(0, 120);
      return [...names.map((name, i) => before[i] - top(name)), box.scrollTop - from];
    });
    check(by > 0, `at ${size} the page does not scroll when it is told to`);
    check(header === 0 && list === 0, `at ${size} the header or the menu moves with the page`);
    check(prompt === by, `at ${size} the page scrolls by ${by}px and the prompt moves by ${prompt}px`);

    const { over, long } = await menu.evaluate((box) => {
      const list = box.querySelector("ul");
      const frame = box.parentElement.getBoundingClientRect();
      return { over: box.getBoundingClientRect().bottom - frame.bottom, long: list.scrollHeight - list.clientHeight };
    });
    check(over < 1, `at ${size} the menu runs ${over}px out of the frame`);
    check(long > 0, `at ${size} the menu has no list of its own to scroll`);

    // The wheel scrolls what the pointer is over. A long menu is that itself, and anything else
    // outside the page passes the turn on to the page.
    const from = await top();
    await wheelOver(menu);
    const moved = () => menu.evaluate((box) => box.querySelector("ul").scrollTop > 0);
    await until(moved, `at ${size} the wheel does not scroll the menu`);
    check((await top()) === from, `at ${size} the wheel over the menu scrolls the page`);
    for (const [name, spot] of [["the header", page.locator("header").first()], ["the page", page.locator("main")]]) {
      await page.evaluate(() => window.scroller().scrollTo(0, 0));
      await wheelOver(spot);
      await until(async () => (await top()) > 0, `at ${size} the wheel over ${name} does not scroll the page`);
    }
  }

  // The focus and the place, once: a term from the menu, a related term, then Back and Forward.
  const place = (at) =>
    page.evaluate((to) => {
      const box = window.scroller();
      box.scrollTo(0, to);
      const seen = (done) => requestAnimationFrame(() => requestAnimationFrame(() => done(box.scrollTop)));
      return new Promise(seen);
    }, at);
  const heading = () => page.locator("main h2").first().textContent();
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "visual-hierarchy", "reduce");
  await place(200);
  // The heading changes with the page itself, so no frame may show the new one further down.
  await page.evaluate(() => {
    const box = window.scroller();
    const name = () => document.querySelector("main h2").textContent;
    const old = name();
    window.late = 0;
    const watch = () => {
      if (name() !== old && box.scrollTop > 0) window.late += 1;
      window.watching = requestAnimationFrame(watch);
    };
    watch();
  });
  await menu.getByRole("link", { name: /^Parallax/ }).click();
  await until(async () => (await heading()) === "Parallax", "the Parallax page does not open from the menu");
  const inFocus = () => page.evaluate(() => document.activeElement.id === "specimen-detail");
  await until(inFocus, "a menu link picked with the pointer keeps the focus to itself");
  const late = await page.evaluate(() => (cancelAnimationFrame(window.watching), window.late));
  check(late === 0, `frames that show a new page where the old one was left: ${late}`);

  // The page grows when its demo arrives, and the browser moves the place along with it.
  await page.waitForFunction(() => !/Loading the demo/.test(document.querySelector("main").textContent));
  const left = await place(1e6);
  const related = page.locator("main a[href^='/t/']").last();
  const name = await related.textContent();
  await related.click();
  await until(async () => (await heading()) === name, `the related page ${name} does not open`);
  check((await top()) === 0, `a related page opens ${await top()}px down`);
  await place(120);
  await page.goBack();
  const back = async () => (await heading()) === "Parallax" && Math.abs((await top()) - left) < 2;
  await until(back, `Back does not return to the place that was left, ${left}px down`);
  await page.goForward();
  const forward = async () => (await heading()) === name && (await top()) === 120;
  await until(forward, "Forward does not return to the place that was left");

  // A key that is passed on to the page has to feel like the browser's own: the same glide to the same place.
  // A low window has more to scroll, so that the end of the page hides no distance that got lost.
  await page.setViewportSize({ width: 1280, height: 600 });
  await open(page, "visual-hierarchy", "no-preference");
  const theme = page.getByRole("button", { name: /^Switch to/ });
  // At rest is a third of a second in one place: a key takes a frame or two before it moves anything.
  const rest = () =>
    page.evaluate(
      () =>
        new Promise((done) => {
          const box = window.scroller();
          let [last, same] = [box.scrollTop, 0];
          const watch = () => {
            same = box.scrollTop === last ? same + 1 : 0;
            last = box.scrollTop;
            if (same < 20) requestAnimationFrame(watch);
            else done(last);
          };
          watch();
        }),
    );
  // Presses the keys from the top of the page, and tells each step the page took and where it ended.
  async function press(from, keys) {
    await place(0);
    await rest();
    await from.focus();
    await page.evaluate(() => {
      const box = window.scroller();
      window.steps = [];
      let last = box.scrollTop;
      const watch = () => {
        if (box.scrollTop !== last) window.steps.push(Math.abs(box.scrollTop - last));
        last = box.scrollTop;
        window.watching = requestAnimationFrame(watch);
      };
      watch();
    });
    for (const key of keys) {
      await page.keyboard.down(key);
      // Chrome drops a key that points up while the page is still at its top.
      await page.waitForFunction(() => window.steps.length > 0);
      await page.waitForTimeout(40);
    }
    for (const key of new Set(keys)) await page.keyboard.up(key);
    const end = await rest();
    return { end, steps: await page.evaluate(() => (cancelAnimationFrame(window.watching), window.steps)) };
  }
  for (const keys of [
    ["PageDown"],
    ["PageDown", "ArrowDown", "ArrowDown"],
    Array(12).fill("ArrowDown"),
    ["End", "PageUp"],
    ["PageDown", "PageUp"],
    ["PageDown", "Home"],
  ]) {
    const said = keys.length === 12 ? "a held ArrowDown" : keys.join(" then ");
    const own = await press(page.locator("main"), keys);
    const passed = await press(theme, keys);
    if (keys.length === 1) {
      // A busy computer skips frames of a glide, so only a step of nearly the whole way is a jump.
      const [most, count] = [Math.max(...passed.steps), passed.steps.length];
      const glides = most < own.end * 0.8;
      check(glides, `${said} on the theme button jumps: ${count} steps, the longest ${most} of ${own.end}px`);
    }
    const ends = `${said} ends at ${passed.end}px from the theme button and at ${own.end}px in the page`;
    check(Math.abs(passed.end - own.end) <= 1, ends);
  }

  // A held key repeats faster than a glide gets going. The page has to keep pace with the key and
  // stop with it: one that crawls at first runs on long after the key is up.
  await page.evaluate(() => {
    const room = document.createElement("div");
    room.id = "room";
    room.style.height = "3000px";
    window.scroller().append(room);
  });
  async function hold(from, key, repeats) {
    await place(0);
    await rest();
    await from.focus();
    for (let i = 0; i <= repeats; i++) {
      await page.keyboard.down(key);
      await page.waitForTimeout(30);
    }
    const up = await top();
    await page.keyboard.up(key);
    const end = await rest();
    return { end, on: end - up };
  }
  for (const [key, repeats] of [["ArrowDown", 30], ["PageDown", 6]]) {
    const own = await hold(page.locator("main"), key, repeats);
    const passed = await hold(theme, key, repeats);
    const said = `${key} held on the theme button`;
    check(Math.abs(passed.end - own.end) <= 1, `${said} ends at ${passed.end}px, and at ${own.end}px in the page`);
    const late = `${said} runs on ${passed.on}px after the key is up, and ${own.on}px in the page`;
    check(passed.on <= own.on + 40, late);
  }
  await page.evaluate(() => document.getElementById("room").remove());

  // A key's scroll that is still running must not run on into the page that opens next.
  const parallax = menu.getByRole("link", { name: /^Parallax/ });
  for (const [from, focus] of [["the page", page.locator("main")], ["the theme button", theme]]) {
    await open(page, "visual-hierarchy", "no-preference");
    await place(200);
    await parallax.click();
    await until(async () => (await heading()) === "Parallax", "the Parallax page does not open from the menu");
    await focus.focus();
    await page.keyboard.press("PageDown");
    await until(async () => (await top()) > 0, `PageDown on ${from} does not scroll the page`);
    await page.evaluate(() => history.back());
    await until(async () => (await heading()) === "Visual Hierarchy", "Back does not open the page before");
    const at = await rest();
    check(at === 200, `Back right after PageDown on ${from} opens the page at ${at}px, and it was left at 200px`);

    await place(0);
    await rest();
    await parallax.hover();
    await focus.focus();
    await page.keyboard.press("End");
    await until(async () => (await top()) > 0, `End on ${from} does not scroll the page`);
    await page.mouse.down();
    await page.mouse.up();
    await until(async () => (await heading()) === "Parallax", "the Parallax page does not open from the menu");
    const start = await rest();
    check(start === 0, `a menu click right after End on ${from} opens the new page ${start}px down`);
  }

  // With Shift the wheel means sideways. The turn after it, without Shift, tells that both have arrived.
  await place(0);
  const { x, y, width: across, height: tall } = await page.locator("header").first().boundingBox();
  await page.mouse.move(x + across / 2, y + tall / 2);
  await page.keyboard.down("Shift");
  await page.mouse.wheel(0, 200);
  await page.keyboard.up("Shift");
  await page.mouse.wheel(0, 50);
  await until(async () => (await top()) > 0, "the wheel over the header does not scroll the page");
  const both = await rest();
  check(both === 50, `Shift with the wheel over the header scrolls the page, by ${both - 50}px`);

  // The list fills the menu's frame, so its edge belongs to the list as much as its middle does.
  const frame = await menu.boundingBox();
  const names = menu.getByRole("list");
  for (const [side, at] of [["left", 4], ["right", frame.width - 4]]) {
    await names.evaluate((list) => list.scrollTo(0, 0));
    await place(0);
    await page.mouse.move(frame.x + at, frame.y + frame.height / 2);
    await page.mouse.wheel(0, 200);
    const either = async () => (await top()) > 0 || (await names.evaluate((list) => list.scrollTop)) > 0;
    await until(either, `the wheel at the ${side} edge of the menu scrolls nothing`);
    check((await rest()) === 0, `the wheel at the ${side} edge of the menu scrolls the page and not the menu`);
  }

  // A window that is too small for that scrolls as a whole, and still reaches the end of the page.
  for (const [width, height] of [[900, 700], [1280, 440]]) {
    const size = `${width} by ${height}`;
    await page.setViewportSize({ width, height });
    await open(page, "visual-hierarchy", "reduce");
    const { whole, short } = await page.evaluate(() => {
      const box = window.scroller();
      box.scrollTo(0, box.scrollHeight);
      const end = document.getElementById("specimen-detail").getBoundingClientRect().bottom;
      return { whole: box === document.scrollingElement, short: end - window.innerHeight };
    });
    check(whole, `at ${size} the page still scrolls in a box of its own`);
    check(short <= 0, `at ${size} the end of the page stays ${short}px below the window`);
  }
  return "window, keys, wheel, menu, focus, Back, glide, small windows";
}

// What a phone does to a 3D picture: a finger on it, and graphics that go away in the background.
// One page stands for all of them, because every 3D page draws on the same stage.
async function workPhone(_, page) {
  const { picture } = await open(page, "pbr-material", "no-preference");
  const home = await still(picture);
  const screen = await page.context().newCDPSession(page);
  const touch = (type, ...fingers) =>
    screen.send("Input.dispatchTouchEvent", { type, touchPoints: fingers.map(([x, y], id) => ({ x, y, id })) });
  // One finger's stroke over the picture. With a thumb, a second finger rests on the text below it.
  async function swipe(right, down, wobble = [], thumb = false) {
    await picture.evaluate((canvas) => canvas.scrollIntoView({ block: "center" }));
    const box = await picture.boundingBox();
    const x = Math.round(box.x + box.width / 3);
    const y = Math.round(box.y + box.height / 2);
    const resting = thumb ? [[x, Math.round(box.y + box.height + 40)]] : [];
    const moves = Array.from({ length: 12 }, (_, step) => [(right * (step + 1)) / 12, (down * (step + 1)) / 12]);
    await touch("touchStart", [x, y]);
    for (const [beside, below] of resting) {
      const plain = ([left, top]) => !document.elementFromPoint(left, top).closest("[role=application], button, a");
      check(await page.evaluate(plain, [beside, below]), "the second finger has no plain text to rest on");
      await touch("touchStart", [x, y], [beside, below]);
    }
    for (const [across, along] of [...wobble, ...moves]) {
      await touch("touchMove", [x + Math.round(across), y + Math.round(along)], ...resting);
      await page.waitForTimeout(16);
    }
    await touch("touchEnd");
  }

  const top = () => page.evaluate(() => window.scroller().scrollTop);
  await swipe(0, 0);
  const from = await top();
  for (const [name, way] of [["up", -1], ["down", 1]]) {
    // A finger lands with a wobble, and here it leans the wrong way both times.
    await swipe(0, 150 * way, [[2, way], [3, 2 * way]]);
    const moved = async () => ((await top()) - from) * -way > 80;
    await until(moved, `a finger moving ${name} over the picture does not scroll the page`);
    check(await looksSame(await still(picture), home), "a finger scrolling past the picture turns it on the way");
  }

  await turnAndReset(page, picture, [
    // Sideways the picture is the finger's, from a stroke too short to be taken for anything else.
    ["a short stroke to the left", () => swipe(-28, 0)],
    ["a short stroke to the right", () => swipe(28, 0)],
    ["a long stroke that sets off downward", () => swipe(140, 0, [[1, 2], [2, 3]])],
    // No browser scrolls under two fingers, so here the stroke that looks like a scroll is none.
    ["a stroke upward beside a resting thumb", () => swipe(0, -100, [], true)],
  ]);

  await picture.evaluate(async (canvas) => {
    const graphics = canvas.getContext("webgl2").getExtension("WEBGL_lose_context");
    graphics.loseContext();
    await new Promise((resolve) => setTimeout(resolve, 200));
    graphics.restoreContext();
  });
  await until(async () => {
    // The stage swaps its canvas for a new one, so a look can land on the one that is leaving.
    const now = await still(picture).catch(() => null);
    return now !== null && looksSame(now, home);
  }, "the picture stays empty after its graphics come back");
  return "finger, reset, lost graphics";
}

// A browser keeps only so many graphics contexts alive, and says so in the console when a page
// goes over. Every 3D page makes one, so this walks through all pages inside one page load.
async function workWalk(_, page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "wireframe", "no-preference");
  const links = page.getByRole("navigation", { name: "Specimen list" }).getByRole("link");
  const count = await links.count();
  let pictures = 0;
  for (let visit = 0; visit < count * 3; visit++) {
    const link = links.nth(visit % count);
    // The page that is leaving has a picture too, so the wait is for a stage that was not there.
    const old = (await link.getAttribute("aria-current")) ? null : await page.$("[data-testid=stage]");
    await link.click();
    const drawn = await page.waitForFunction((old) => {
      const stage = document.querySelector("[data-testid=stage]");
      if (stage === old) return null;
      if (!stage?.firstElementChild || /Loading the demo/.test(stage.textContent)) return null;
      const canvas = stage.querySelector("[aria-roledescription='3D view'] canvas");
      return !canvas || canvas.dataset.engine ? { threes: canvas ? 1 : 0 } : null;
    }, old);
    pictures += (await drawn.jsonValue()).threes;
  }
  check(pictures >= 24, `only ${pictures} 3D pictures were drawn, too few to use the contexts up`);
  return `${count * 3} pages in one load, ${pictures} 3D pictures`;
}

// The code of the bento demo, by its name on the dev server and in the built app.
const BENTO_FILE = /\/bento-grid(\/Demo\.|-demo-)/;

// A demo whose code does not arrive. The page has to say so, keep its buttons in reach, leave the
// keyboard with whoever uses it, and draw the demo once the code is there.
async function workLostDemo(_, page) {
  await page.setViewportSize({ width: 1280, height: 760 });
  let lost = true;
  let asked = 0;
  // A step that has the reader do something before the answer comes holds the answer back that long.
  let answer = Promise.resolve();
  let release = () => {};
  const holdBack = () => (answer = new Promise((resolve) => (release = resolve)));
  let dropped = 0;
  await page.route(BENTO_FILE, async (route) => {
    asked++;
    await answer;
    if (lost) dropped++;
    await (lost ? route.abort() : route.continue());
  });
  let reports = 0;
  page.on("console", (message) => {
    const loud = ["error", "warning"].includes(message.type());
    if (loud && workLostDemo.expects(message.text(), message.location().url)) reports++;
  });
  const { stage } = await open(page, "bento-grid", "no-preference");
  const alert = stage.getByRole("alert");
  await alert.getByText("This demo didn’t load").waitFor();
  const again = alert.getByRole("button", { name: "Try again" });
  const loading = stage.getByText("Loading the demo");
  const focus = () => page.evaluate(() => document.activeElement.textContent || document.activeElement.ariaLabel);
  const onStage = () => stage.evaluate((box) => box === document.activeElement);
  const top = () => page.evaluate(() => window.scroller().scrollTop);

  // A button that has just scrolled into sight sits on the lower edge, in a window of any height.
  // The shortest one here scrolls as a whole.
  for (const height of [440, 520, 640, 760, 900, 1040]) {
    await page.setViewportSize({ width: 1280, height });
    for (const name of ["Try again", "Reload the page"]) {
      const free = await alert.getByRole("button", { name }).evaluate((button) => {
        const { bottom } = button.getBoundingClientRect();
        window.scroller().scrollBy(0, bottom - window.floor() + 4);
        const box = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      });
      check(free, `something covers "${name}" in a window ${height}px tall`);
    }
  }
  await page.setViewportSize({ width: 1280, height: 760 });

  await again.press("Enter");
  const back = "after a try that failed too, the keyboard is not back on Try again";
  await until(async () => (await focus()) === "Try again", back);

  // The reader does not wait for the answer.
  holdBack();
  await again.press("Enter");
  const search = page.getByLabel("Search specimens");
  await search.click();
  await page.keyboard.type("gl");
  release();
  await alert.waitFor();
  await page.keyboard.type("ass");
  check((await search.inputValue()) === "glass", "a late failure takes the keyboard out of the search box");
  await search.fill("");

  // The stage is taller than what this window shows of the page, and the focus waits in it during a try.
  await page.setViewportSize({ width: 1280, height: 500 });
  await again.evaluate((button) => {
    window.scroller().scrollBy(0, button.getBoundingClientRect().bottom - window.floor() + 12);
  });
  const rest = await top();
  holdBack();
  await again.press("Enter");
  await loading.waitFor();
  check((await top()) === rest, "Try again by keyboard moves the page");
  release();
  await until(async () => (await focus()) === "Try again", back);
  check((await top()) === rest, "a message that follows a try by keyboard moves the page");

  holdBack();
  await again.click();
  await page.evaluate(() => window.scroller().scrollTo(0, window.scroller().scrollHeight));
  const scrolled = await top();
  release();
  await loading.waitFor({ state: "detached" });
  await alert.waitFor();
  check((await top()) === scrolled, "a late failure scrolls the page back up");

  // The page scrolls in a box below the header, so a button can be inside the window and still hidden.
  await page.setViewportSize({ width: 1280, height: 600 });
  const place = await again.evaluate((button) => {
    const box = window.scroller();
    box.scrollBy(0, button.getBoundingClientRect().bottom - box.getBoundingClientRect().top + 20);
    return box.scrollTop;
  });
  holdBack();
  await again.press("Enter");
  await loading.waitFor();
  await page.evaluate((to) => window.scroller().scrollTo(0, to), place);
  release();
  await alert.waitFor();
  const hidden = await again.evaluate((button) => {
    const { top, bottom } = button.getBoundingClientRect();
    return top >= 0 && bottom <= window.scroller().getBoundingClientRect().top;
  });
  check(hidden, "Try again is not inside the window and above the box that scrolls, so this proves nothing");
  check(await onStage(), "the message gives the focus to a button that is scrolled out of sight in the page's box");
  check((await top()) === place, "a message whose button is out of sight in the page's box scrolls the page");

  // Playwright tells every page that it has the focus. Only without that can another tab take it away.
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.evaluate(() => window.scroller().scrollTo(0, 0));
  const chrome = await page.context().newCDPSession(page);
  await chrome.send("Emulation.setFocusEmulationEnabled", { enabled: false });
  const other = await page.context().newPage();
  const show = async (tab) => {
    await tab.bringToFront();
    const settled = async () => (await page.evaluate(() => document.hasFocus())) === (tab === page);
    await until(settled, `the window does not ${tab === page ? "come back to the front" : "go behind another one"}`);
  };
  await show(page);
  holdBack();
  await again.press("Enter");
  await loading.waitFor();
  await show(other);
  release();
  await alert.waitFor();
  check(await onStage(), "a message in a window that is behind moves the focus");
  await show(page);
  await until(async () => (await focus()) === "Try again", "back in the window, the keyboard is not on Try again");
  const ring = await again.evaluate((button) => button.matches(":focus-visible"));
  check(ring, "back in the window, Try again has the focus and does not show it");
  // The reader clicks on plain text and goes on by keyboard, so a button that took the focus would show it.
  await alert.getByText("This demo didn’t load").click();
  await page.keyboard.press("ArrowDown");
  await show(other);
  await show(page);
  check(await onStage(), "the message reaches for the focus again when the window is back a second time");
  await other.close();
  await chrome.send("Emulation.setFocusEmulationEnabled", { enabled: true });

  // A mouse click leaves no ring on what it focuses. A button that got such a focus from the
  // message would be pressed by Space, where the reader means to scroll on.
  await page.evaluate(() => window.scroller().scrollTo(0, 0));
  holdBack();
  await again.click();
  await loading.click();
  release();
  await alert.waitFor();
  const unseen = "after a mouse click, the message gives the focus to a button that does not show it";
  check(await onStage(), unseen);
  const [tries, from] = [asked, await top()];
  await page.keyboard.press("Space");
  await until(async () => (await top()) > from, "Space on a message the mouse brought up does not scroll the page");
  check(asked === tries, "Space on a message the mouse brought up tries again");

  lost = false;
  await again.click();
  await loading.waitFor({ state: "detached" });
  await alert.waitFor({ state: "detached" });
  check(await onStage(), "the demo that came back does not hold the focus");
  // Two lines for each try that failed, and no third one that merely names the same file.
  await until(() => reports >= 2 * dropped, "a try that failed left the console short of its two lines");
  // A line can also come from the demo that is back, some time after it is drawn.
  await page.waitForTimeout(800);
  check(reports === 2 * dropped, `the console names the demo's file ${reports} times, for ${dropped} failed tries`);
  return "message, buttons in reach, keyboard, page's own box, window behind, mouse, another try, console";
}
// The browser reports the request that failed, and React the error that came of it.
workLostDemo.expects = (text, from) =>
  BENTO_FILE.test(text.startsWith("Failed to load resource") ? from : text);

// One window each. Tabs that share a window take turns being drawn, which makes them slow.
async function openWindow(browser, options = {}) {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], ...options });
  context.setDefaultTimeout(10_000);
  // The app has to work without the rest of the web. A request that fails ends up in the console.
  await context.route(({ origin }) => origin !== new URL(BASE).origin, (route) => route.abort());
  // Keeps the source of every shader, so a check can run the page's own math.
  await context.addInitScript(() => {
    // A big window scrolls the page in a box of its own. Any other one scrolls as a whole.
    window.scroller = () => {
      const box = document.getElementById("specimen-detail");
      return getComputedStyle(box).overflowY === "visible" ? document.scrollingElement : box;
    };
    // The lower edge of what that shows.
    window.floor = () => {
      const box = window.scroller();
      if (box === document.scrollingElement) return window.innerHeight;
      return box.getBoundingClientRect().top + box.clientTop + box.clientHeight;
    };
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
  // Chrome repaints only the part of a page that changed, and the seam can leave a pixel on a rounded
  // edge a shade off. The checks compare pictures pixel by pixel, so here it repaints each tile whole.
  args: [...GRAPHICS, "--ignore-gpu-blocklist", "--disable-partial-raster"],
});
const windows = await Promise.all(Array.from({ length: WINDOWS }, () => openWindow(browser)));

// Only a Chrome that is closed clears its profile folder, which can take over a minute on a busy computer.
async function leave(code) {
  await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 90_000))]);
  process.exit(code);
}

const started = Date.now();
const jobs = [
  ["the app itself", workShell],
  ["what stays put", workFrame],
  ["a 3D picture on a phone", workPhone, { viewport: PHONE, hasTouch: true }],
  ["a demo that does not load", workLostDemo],
  ["every page in one load", workWalk],
  ...(await findTerms(windows[0])).map((id) => [id, workTerm]),
];
const known = jobs.map(([id]) => id);
const wanted = ONLY?.map((name) => name.trim()) ?? known;
const unknown = wanted.filter((name) => !known.includes(name));
if (unknown.length > 0) {
  const list = (names) => names.map((name) => `"${name}"`).join(", ");
  console.error(`FIELDGUIDE_ONLY has names that no job has: ${list(unknown)}\nThe jobs are: ${list(known)}`);
  await leave(1);
}
const queue = jobs.filter(([id]) => wanted.includes(id));
let failures = 0;

async function runJobs(context) {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const [id, work, own] = job;
    const page = await (own ? await openWindow(browser, own) : context).newPage();
    const complaints = [];
    page.on("console", (message) => {
      if (!["error", "warning"].includes(message.type())) return;
      const text = message.text();
      // Motion points out that the test asked for less motion, and software drawing that a picture was read.
      if (/^You have Reduced Motion enabled|GPU stall due to ReadPixels/.test(text)) return;
      if (!work.expects?.(text, message.location().url)) complaints.push(text);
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
    await (own ? page.context() : page).close();
  }
}

await Promise.all(windows.map(runJobs));
console.log(`${failures === 0 ? "All good" : `${failures} failed`} in ${Math.round((Date.now() - started) / 1000)}s`);
await leave(failures === 0 ? 0 : 1);
