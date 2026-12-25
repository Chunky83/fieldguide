// Takes the pictures in docs/readme/ from the running app, each one in light and dark:
//   index/<id>  the card of a term
//   tour/<id>-<value>  a demo of "Try this first" at one of its settings, and a still if it moves
//   clip        the loop at the top, plus a phone version and a still for people who want less motion
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const APP = process.env.FIELDGUIDE_URL ?? "http://127.0.0.1:4173";
const OUT = fileURLToPath(new URL("../docs/readme/", import.meta.url));
const WINDOWS = 5;
const MODES = ["light", "dark"];
const WORKBENCH = "[aria-labelledby=workbench-heading]";

// The same choice as in e2e/all-specimens.mjs: Linux build servers have no graphics card.
const GRAPHICS =
  process.platform === "linux"
    ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    : ["--enable-gpu"];

// `crop` is what a card shows: [left, top, width] in pixels from the corner of the stage, in a
// window as wide as a phone unless `window` says otherwise. A new term shows the top of its stage
// until it gets a line here.
const CARD = { width: 144, height: 96 };
const PHONE = 390;
const DESKTOP = 928;
const BALL = [12, 65, 322];
const CARDS = {
  wireframe: { crop: [16, 14, 314], pose: preset("First sketch") },
  "visual-hierarchy": { crop: [22, 54, 296] },
  "bento-grid": { crop: [4, 4, 338] },
  "nine-patch": {
    crop: [0, 143, 306],
    css: "[data-testid=stage] :is(figcaption, p) { visibility: hidden }",
    pose: (page) => drag(page, page.getByTestId("ninepatch-handle"), 30, 60),
  },
  "rice-the-design": { crop: [12, 12, 322] },
  "type-scale": { window: DESKTOP, crop: [17, 58, 408] },
  "skeleton-screen": { crop: [29, 136, 288] },
  "empty-state": { crop: [12, 90, 322] },
  affordance: {
    crop: [22, 66, 180],
    async pose(page) {
      await showPointer(page, "arrow");
      const [x, y] = await middle(page.getByTestId("affordance-save"));
      await page.mouse.move(x + 34, y + 6);
    },
  },
  "coyote-time": { crop: [12, 84, 300], moving: true, pose: lateJump },
  hitstop: { window: DESKTOP, crop: [218, 84, 450], moving: true, pose: heavyHit },
  "information-scent": {
    crop: [18, 166, 250],
    pose: (page) => page.getByTestId("panel").getByRole("switch", { name: "Mark the words that help" }).click(),
  },
  "graceful-degradation": { window: DESKTOP, crop: [130, 88, 345] },
  "perceived-latency": { window: DESKTOP, crop: [118, 138, 420], moving: true, pose: halfASearch },
  "spatial-flow": { crop: [30, 48, 290] },
  sandbox: { crop: [4, 4, 338], pose: preset("Risky idea") },
  shader: { window: DESKTOP, crop: [40, 24, 480] },
  "fresnel-shader": { crop: BALL, pose: preset("Force field") },
  dithering: { crop: [12, 45, 322], pose: preset("Handheld") },
  "pbr-material": { crop: BALL, pose: preset("Chrome") },
  "fbm-terrain": { window: DESKTOP, crop: [70, 20, 420] },
  "toon-cel-shading": { window: DESKTOP, crop: [92, 38, 390], pose: preset("Comic book") },
  "phong-attenuation": { crop: BALL },
  "cubemap-skybox": {
    window: DESKTOP,
    crop: [40, 14, 474],
    async pose(page) {
      await preset("Wide angle")(page);
      await drag(page, page.getByRole("application"), 18, 13);
    },
  },
  glassmorphism: { crop: [12, 14, 322] },
  skeuomorphism: { crop: [3, 44, 340], pose: preset("Old synth") },
  "specular-occlusion": { crop: [12, 70, 322], pose: preset("Angle-aware") },
  isometric: { window: DESKTOP, crop: [126, 80, 330] },
  "low-poly": { crop: BALL, pose: preset("Gem") },
  "spring-physics": {
    crop: [4, 4, 338],
    css: "[data-testid=stage] :is(figcaption, p, [data-testid=spring-track] + div) { display: none }",
    moving: true,
    async pose(page) {
      await preset("Wobbly")(page);
      await send(page, 230);
    },
  },
  "easing-curve": { crop: [32, 80, 264] },
  stagger: { crop: [12, 2, 322] },
  "squash-and-stretch": { crop: [13, 150, 320] },
  parallax: { crop: [59, 12, 228] },
  "impact-frame": { crop: [14, 14, 286], pose: (page) => page.getByRole("button", { name: "Frame 3, impact" }).click() },
};

// What happens on a page of the tour while its picture is taken. A `film` returns its best frame, for
// people who want less motion.
const TOUR = {
  "coyote-time": {
    css: "[data-testid=coyote-stage] ~ * { display: none }",
    async film(page, roll) {
      const jump = page.getByTestId("coyote-jump");
      await jump.dispatchEvent("click");
      await page.clock.runFor(2400);
      await roll(0.75);
      await jump.dispatchEvent("click");
      const still = await roll(0.45);
      await roll(1.95);
      return still;
    },
  },
  glassmorphism: {
    // Room for the longest verdict, so all settings are the same height.
    css: "[data-testid=verdict] { min-height: 60px }",
    pose: (page) => drag(page, page.getByTestId("glass-pane"), -160, -42),
  },
  "spring-physics": {
    css: "[data-testid=spring-track] + div, figcaption > :last-child, figure ~ p { display: none }",
    async film(page, roll) {
      const send = page.getByText("Send it across");
      await page.clock.runFor(4000);
      await send.dispatchEvent("click");
      const still = await roll(0.25);
      await roll(1.95);
      await send.dispatchEvent("click");
      await roll(2.2);
      return still;
    },
  },
};

const POINTERS = {
  arrow: `<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 1.5v18.2l4.7-4.3 3 7.2 3.7-1.6-3-7h6.5z" fill="#111827" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  finger: `<svg width="36" height="36" viewBox="0 0 36 36" style="margin:-18px"><circle cx="18" cy="18" r="16" fill="#111827" fill-opacity=".28" stroke="#fff" stroke-width="2.5"/></svg>`,
};
const FPS = 20;

function preset(name) {
  return (page) => page.getByTestId("panel").getByRole("radio", { name, exact: true }).click();
}

// Screenshots leave the pointer out, so this draws one that follows the real one.
async function showPointer(page, shape) {
  await page.evaluate((shape) => {
    const pointer = document.createElement("div");
    pointer.innerHTML = shape;
    pointer.style.cssText = "position:fixed;left:0;top:0;z-index:99;pointer-events:none";
    document.body.append(pointer);
    const follow = (event) => (pointer.style.translate = `${event.clientX}px ${event.clientY}px`);
    addEventListener("pointermove", follow, true);
    addEventListener("pointerdown", () => (pointer.style.scale = 0.86), true);
    addEventListener("pointerup", () => (pointer.style.scale = 1), true);
  }, POINTERS[shape]);
}

async function middle(target) {
  const box = await target.boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
}

async function drag(page, target, right, down) {
  const [x, y] = await middle(target);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + right, y + down, { steps: 8 });
  await page.mouse.up();
}

// Presses 60ms after the edge, in the 0.4 speed the page starts with, and stops on the way up.
async function lateJump(page) {
  const jump = page.getByTestId("coyote-jump");
  await jump.click();
  await page.clock.runFor(3150);
  await jump.click();
  await page.clock.runFor(260);
}

// Stops the clock while the mallet stands still in the dummy.
async function heavyHit(page) {
  await page.getByRole("button", { name: "Heavy hit" }).dispatchEvent("click");
  await page.clock.runFor(460);
}

// Two of the four flights are there on one side, and nothing at all on the other.
async function halfASearch(page) {
  await page.getByTestId("latency-yours").getByRole("button").dispatchEvent("click");
  await page.clock.runFor(1700);
}

// Sends the block over and back, and stops the clock while it is on its way.
async function send(page, time) {
  const button = page.getByText("Send it across");
  await button.dispatchEvent("click");
  await page.clock.runFor(4000);
  await button.dispatchEvent("click");
  await page.clock.runFor(time);
}

// A 3D view glides on after a drag, for longer on a busy computer. A page that never stops moving
// gets its picture after five seconds.
async function rest(page) {
  const stage = page.getByTestId("stage");
  const end = Date.now() + 5000;
  let last;
  let next = await stage.screenshot();
  do {
    last = next;
    await page.waitForTimeout(150);
    next = await stage.screenshot();
  } while (!last.equals(next) && Date.now() < end);
}

// Pages that only need a picture at rest share a window, so the app loads once.
const shared = new Map();

async function visit(browser, id, { mode, width, height = 1700, scale = 2, moving = false }) {
  const open = async () => {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: scale,
      reducedMotion: moving ? "no-preference" : "reduce",
      permissions: ["clipboard-write"],
    });
    await context.addInitScript((theme) => localStorage.setItem("fieldguide-theme", theme), mode);
    if (moving) await context.clock.install();
    return context;
  };
  const key = `${mode} ${width} ${scale}`;
  if (!moving && !shared.has(key)) shared.set(key, open());
  const page = await (await (moving ? open() : shared.get(key))).newPage();

  await page.goto(`${APP}/t/${id}`, { waitUntil: "commit" });
  await page.waitForFunction(() => {
    const stage = document.querySelector("[data-testid=stage]");
    return stage?.firstElementChild && !/Loading the demo/.test(stage.textContent);
  });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise(requestAnimationFrame);
    const canvas = document.querySelector("[data-testid=stage] [aria-roledescription='3D view'] canvas");
    for (let i = 0; canvas && !canvas.dataset.engine; i++) {
      if (i > 600) throw new Error("the 3D view never starts");
      await frame();
    }
    for (let i = 0; i < 6; i++) await frame();
  });
  // The hint on a 3D view is for people who can turn it, and a picture does not turn.
  await page.addStyleTag({ content: "[role=application] > p { display: none }" });
  // From here on time only passes when a picture asks for it.
  if (moving) await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 2000);
  return page;
}

async function save(name, image, options) {
  const file = path.join(OUT, `${name}.webp`);
  await mkdir(path.dirname(file), { recursive: true });
  const { size } = await image.webp({ quality: 84, smartSubsample: true, ...options }).toFile(file);
  console.log(`${name}  ${Math.round(size / 1024)} KB`);
}

async function takeCard(browser, { id, name }, mode) {
  const { crop = [12, 12, 322], window = PHONE, css, pose, moving } = CARDS[id] ?? {};
  const page = await visit(browser, id, { mode, width: window, moving });
  if (css) await page.addStyleTag({ content: css });
  await pose?.(page);
  await rest(page);

  const stage = await page.getByTestId("stage").boundingBox();
  const [left, top, width] = crop;
  const shot = await page.screenshot({
    clip: { x: stage.x + left, y: stage.y + top, width, height: (width * CARD.height) / CARD.width },
  });
  await page.evaluate(
    async ({ src, name, card }) => {
      document.documentElement.style.background = "none";
      document.body.style.background = "none";
      document.body.innerHTML = `
        <figure style="box-sizing:border-box;width:${card.width}px;overflow:hidden;border:1px solid var(--fg-border-strong);border-radius:10px;background:var(--fg-surface)">
          <img src="${src}" style="display:block;width:100%;height:${card.height}px;object-fit:cover;border-bottom:1px solid var(--fg-border)">
          <figcaption style="padding:6px 9px 7px;font:500 12px/16px var(--font-sans);color:var(--fg-text);white-space:nowrap">${name}</figcaption>
        </figure>`;
      await document.querySelector("img").decode();
    },
    { src: `data:image/png;base64,${shot.toString("base64")}`, name, card: CARD },
  );
  await save(`index/${id}-${mode}`, sharp(await page.locator("figure").screenshot({ omitBackground: true })));
  await page.close();
}

// Leaves only the workbench on the page. With a `control`, its title bar and other controls go too.
async function isolate(page, { control, css = "" }) {
  const rest = `${WORKBENCH} > :first-child, [data-testid=panel] > div > :not([data-param=${control}])`;
  await page.addStyleTag({ content: control ? `${rest} { display: none } ${css}` : css });
  await page.evaluate((workbench) => {
    for (let node = document.querySelector(workbench); node.parentElement; node = node.parentElement) {
      node.parentElement.style.background = "none";
      for (const other of node.parentElement.children) {
        if (other !== node) other.style.visibility = "hidden";
      }
    }
  }, WORKBENCH);
  return page.locator(WORKBENCH);
}

async function takeStop(browser, id, mode, { control, value }) {
  const { css = "", pose, film } = TOUR[id];
  // A window just tall enough for the card, because a frame takes longer in a taller one.
  const page = await visit(browser, id, {
    mode,
    width: 402,
    height: film ? 1000 : undefined,
    scale: film ? 1.5 : 2,
    moving: Boolean(film),
  });
  const card = await isolate(page, {
    control,
    css: `[data-testid=stage] ~ div, [data-param] > p { display: none } ${css}`,
  });
  const slider = page.locator(`[data-param=${control}]`).getByRole("slider");
  await slider.fill(value);
  await slider.blur();

  const name = `tour/${id}-${value}`;
  // On a phone the text starts right under the picture, so the picture brings its own space.
  const { height, ...box } = await card.boundingBox();
  const shoot = () => page.screenshot({ clip: { ...box, height: height + 18 }, omitBackground: true });
  if (film) {
    const { frames, roll } = camera(page, shoot);
    const still = await film(page, roll);
    // Flat shapes and small text: this way they stay sharp, and the file is smaller too.
    await save(`${name}-${mode}`, join(frames), { ...looped(frames), nearLossless: true, quality: 60 });
    await save(`${name}-still-${mode}`, sharp(still));
  } else {
    await pose?.(page);
    await page.mouse.move(0, 0);
    await rest(page);
    await save(`${name}-${mode}`, sharp(await shoot()));
  }
  await page.close();
}

const STEP = 1000 / FPS;
const join = (frames) => sharp(frames.map(({ png }) => png), { join: { animated: true } });
const looped = (frames) => ({ loop: 0, delay: frames.map(({ delay }) => delay) });

// Films a page that stands still: every frame moves its clock on by one step. Frames that look the
// same become one longer frame.
function camera(page, shoot) {
  const frames = [];
  async function roll(seconds, act) {
    const count = Math.round(seconds * FPS);
    for (let i = 1; i <= count; i++) {
      await act?.(i / count);
      await page.clock.runFor(STEP);
      await page.evaluate((step) => {
        // Style animations follow the real clock, so move them along by hand.
        for (const animation of document.getAnimations()) {
          const { endTime } = animation.effect.getComputedTiming();
          if (animation.playState === "running") animation.pause();
          animation.stepped = (animation.stepped ?? 0) + step;
          if (animation.stepped < endTime) animation.currentTime = animation.stepped;
          else animation.finish();
        }
      }, STEP);
      const png = await shoot();
      const last = frames.at(-1);
      if (last?.png.equals(png)) last.delay += STEP;
      else frames.push({ png, delay: STEP });
    }
    return frames.at(-1).png;
  }
  return { frames, roll };
}

const between = (from, to, part) => from + (to - from) * part;
const ease = (part) => (part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2);

async function takeClip(browser, mode, { name, width, scale, pointer, only }) {
  const page = await visit(browser, "pbr-material", { mode, width, height: 1200, scale, moving: true });
  const card = await isolate(page, only);
  await page.evaluate(() => {
    const chips = [...document.querySelectorAll("[data-testid=panel] [role=radio]")];
    chips.find((chip) => chip.textContent === "Brushed gold").click();
  });
  const slider = page.locator("[data-param=roughness]").getByRole("slider");
  await slider.focus();
  for (let i = 0; i < 50; i++) await page.keyboard.press("ArrowLeft");
  await slider.blur();

  await showPointer(page, pointer);

  // WebP skips a block of 8 pixels when each of them barely changes. In a slow drag that adds up to
  // a stain on the ball. One faint dot per block that comes and goes keeps every block coming. The dots
  // fade, because Chrome draws all the text a little differently when a layer comes or goes.
  await page.evaluate((size) => {
    const box = document.querySelector("[role=application]").getBoundingClientRect();
    const dots = document.createElement("div");
    dots.id = "dots";
    dots.style.cssText = `position:fixed;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;pointer-events:none;will-change:opacity;opacity:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Cpath d='M0 0h1v1H0z' opacity='.04'/%3E%3C/svg%3E") 0 0/${size}px`;
    document.body.append(dots);
  }, 8 / scale);

  const { frames, roll } = camera(page, () => card.screenshot({ omitBackground: true }));
  let at = [0, 0];
  async function play(seconds, to = at, dragging = false) {
    const from = at;
    await roll(seconds, async (part) => {
      at = to.map((end, axis) => between(from[axis], end, ease(part)));
      await page.mouse.move(...at);
      if (dragging) {
        await page.evaluate(() => {
          const { style } = document.getElementById("dots");
          style.opacity = 1 - style.opacity;
        });
      }
    });
  }

  const track = await page.locator("[data-param=roughness] .h-1\\.5").first().boundingBox();
  const spot = (roughness) => [track.x + track.width * roughness, track.y + track.height / 2];
  const copy = await middle(page.getByRole("button", { name: "Copy prompt" }));

  at = spot(0.05);
  await page.mouse.move(...at);
  await page.clock.runFor(1000);
  await page.waitForTimeout(300);
  await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
  await play(0.6);
  await page.mouse.down();
  await play(0.2);
  await play(1.7, spot(0.92), true);
  await play(0.9);
  await play(1.3, spot(0.05), true);
  await page.mouse.up();
  await play(0.7);
  await play(0.6, copy);
  await page.mouse.down();
  await play(0.1);
  await page.mouse.up();
  await play(1.1);
  await play(0.7, spot(0.05));
  await play(0.3);

  await save(`${name}-${mode}`, join(frames), { ...looped(frames), quality: 86 });
  await save(`${name}-still-${mode}`, sharp(frames[0].png));
  await page.close();
}

const CLIPS = [
  {
    name: "clip",
    width: DESKTOP,
    scale: 1.5,
    pointer: "arrow",
    // Room for the longest description, so the card keeps its height.
    only: { css: "[data-testid=stage] .fg-note { min-height: 60px }" },
  },
  {
    name: "clip-phone",
    width: PHONE,
    scale: 2,
    pointer: "finger",
    only: {
      control: "roughness",
      css: `.fg-note, [aria-labelledby=prompt-heading] > p { display: none }
        [role=application] { height: 200px }`,
    },
  },
];

export async function takePictures(terms, names, tour) {
  const jobs = [];
  for (const mode of MODES) {
    if (names.includes("clip")) jobs.push(...CLIPS.map((clip) => (browser) => takeClip(browser, mode, clip)));
    for (const [id, { control, picks }] of Object.entries(tour)) {
      if (!names.includes(id)) continue;
      for (const value of Object.keys(picks)) {
        jobs.push((browser) => takeStop(browser, id, mode, { control, value }));
      }
    }
    for (const term of terms) {
      if (names.includes(term.id)) jobs.push((browser) => takeCard(browser, term, mode));
    }
  }
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    // The graphics card only draws the 3D views. It draws round corners a hair differently from one
    // frame to the next, and then a clip has to store every frame in full. LCD text is for one kind of
    // screen: anywhere else its letters have colored edges.
    args: [...GRAPHICS, "--ignore-gpu-blocklist", "--disable-gpu-rasterization", "--disable-lcd-text"],
  });
  try {
    await Promise.all(
      Array.from({ length: WINDOWS }, async () => {
        for (let take = jobs.shift(); take; take = jobs.shift()) await take(browser);
      }),
    );
  } finally {
    // Only a Chrome that is closed clears its profile folder, which can take over a minute on a busy computer.
    await Promise.race([browser.close(), new Promise((late) => setTimeout(late, 90_000))]);
  }
}
