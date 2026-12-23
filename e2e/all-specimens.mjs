import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.FIELDGUIDE_URL ?? "http://127.0.0.1:4173";
const OUT = process.env.FIELDGUIDE_SHOTS ?? "/tmp/fieldguide-shots";

const specimens = [
  { id: "wireframe", name: "Wireframe", category: "UI" },
  { id: "visual-hierarchy", name: "Visual Hierarchy", category: "UI" },
  { id: "bento-grid", name: "Bento Grid", category: "UI" },
  { id: "nine-patch", name: "Nine-patch", category: "UI" },
  { id: "rice-the-design", name: "Rice the Design", category: "UI" },
  { id: "affordance", name: "Affordance", category: "UX & Flow" },
  { id: "coyote-time", name: "Coyote Time", category: "UX & Flow" },
  { id: "spatial-flow", name: "Spatial Flow", category: "UX & Flow" },
  { id: "fresnel-shader", name: "Fresnel Shader", category: "Shaders" },
  { id: "dithering", name: "Dithering", category: "Shaders" },
  { id: "pbr-material", name: "PBR Material", category: "Shaders" },
  { id: "fbm-terrain", name: "fBm Terrain (Fractal Brownian Motion)", category: "Shaders" },
  { id: "toon-cel-shading", name: "Toon / Cel Shading", category: "Shaders" },
  { id: "phong-attenuation", name: "Phong + Attenuation", category: "Shaders" },
  { id: "cubemap-skybox", name: "Cubemap Skybox", category: "Shaders" },
  { id: "glassmorphism", name: "Glassmorphism", category: "Visual Styles" },
  { id: "skeuomorphism", name: "Skeuomorphism", category: "Visual Styles" },
  { id: "isometric", name: "Isometric", category: "Art Styles" },
  { id: "low-poly", name: "Low Poly", category: "Art Styles" },
  { id: "spring-physics", name: "Spring Physics", category: "Motion" },
  { id: "easing-curve", name: "Easing Curve", category: "Motion" },
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function interact(page, id) {
  if (id === "wireframe") {
    await page.getByRole("tab", { name: "Hi-fi" }).click();
    await page.getByText("Aurora lamp").waitFor();
    await page.getByRole("tab", { name: "Mid-fi" }).click();
  } else if (id === "visual-hierarchy") {
    const slider = page.getByRole("slider").first();
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("switch", { name: "Squint test" }).click();
  } else if (id === "bento-grid") {
    await page.getByTestId("bento-tile-Hero").hover();
    await page.getByTestId("bento-tile-Hero").getByText("2x2").waitFor();
    await page.getByRole("tab", { name: "Even grid" }).click();
    await page.getByRole("tab", { name: "Bento" }).click();
  } else if (id === "nine-patch") {
    const slider = page.getByRole("slider").first();
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.getByText("Nine-patch: corners stay round").waitFor();
  } else if (id === "rice-the-design") {
    await page.getByRole("tab", { name: "Ink" }).click();
    await page.getByText("#60a5fa").waitFor();
  } else if (id === "affordance") {
    await page.getByRole("tab", { name: "Hidden" }).click();
    await page.getByTestId("affordance-save").click();
    await page.getByText("Saved 1 time.").waitFor();
    await page.getByTestId("affordance-note").fill("Still editable");
    await page.getByRole("tab", { name: "Clear" }).click();
  } else if (id === "coyote-time") {
    const demo = page.getByTestId("coyote-demo");
    await page.getByTestId("coyote-jump").click();
    await page.locator('[data-testid="coyote-demo"][data-phase="running"]').waitFor();
    // No press: the runner leaves the ledge, falls, and waits for a retry.
    await page.locator('[data-testid="coyote-demo"][data-phase="down"]').waitFor({ timeout: 15000 });
    const status = await page.getByTestId("coyote-status").innerText();
    assert(/Fell without a jump/.test(status), `Coyote status did not update: ${status}`);
    await page.waitForTimeout(500);
    await page.keyboard.press("Space");
    assert((await demo.getAttribute("data-phase")) === "running", "Space did not restart the run");
    await page.getByTestId("coyote-reset").click();
  } else if (id === "spatial-flow") {
    await page.getByRole("button", { name: "Forward" }).click();
    await page.getByTestId("spatial-layer-Edit").waitFor();
    await page.getByRole("button", { name: "Back" }).click();
  } else if (id === "fresnel-shader" || id === "dithering" || id === "pbr-material" || id === "fbm-terrain" || id === "toon-cel-shading" || id === "phong-attenuation" || id === "cubemap-skybox" || id === "isometric" || id === "low-poly") {
    const slider = page.getByRole("slider").first();
    if (await slider.count()) {
      await slider.focus();
      await page.keyboard.press("ArrowRight");
    }
    const canvas = page.locator("canvas").first();
    await canvas.waitFor({ timeout: 8000 });
    const box = await canvas.boundingBox();
    assert(box && box.width > 80 && box.height > 80, `${id} canvas is missing or tiny`);
    await canvas.hover();
    if (id === "dithering") {
      await page.getByRole("tab", { name: "Noise" }).click();
    }
    if (id === "cubemap-skybox") {
      await page.getByRole("tab", { name: "night" }).click();
    }
    if (id === "isometric") {
      await page.getByRole("tab", { name: "Perspective" }).click();
      await page.getByRole("tab", { name: "Isometric" }).click();
    }
    if (id === "fbm-terrain") {
      await page.getByRole("switch", { name: "Wireframe" }).click();
    }
  } else if (id === "glassmorphism") {
    const pane = page.getByTestId("glass-pane");
    const box = await pane.boundingBox();
    assert(box, "glass pane missing");
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 70, box.y + 40);
    await page.mouse.up();
  } else if (id === "skeuomorphism") {
    await page.getByTestId("skeuo-play").hover();
    await page.getByTestId("skeuo-play").dispatchEvent("pointerdown");
    await page.getByTestId("skeuo-switch").click();
  } else if (id === "spring-physics") {
    const track = page.getByTestId("spring-track");
    const box = await track.boundingBox();
    assert(box, "spring track missing");
    await page.mouse.move(box.x + 24, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + 140, box.y + 20);
    await page.mouse.up();
    await page.getByRole("button", { name: "Release spring" }).click();
  } else if (id === "easing-curve") {
    await page.getByRole("tab", { name: "Ease in", exact: true }).click();
    const handle = page.getByTestId("easing-handle-2");
    const box = await handle.boundingBox();
    assert(box, "easing handle missing");
    await page.mouse.move(box.x + 4, box.y + 4);
    await page.mouse.down();
    await page.mouse.move(box.x + 18, box.y - 10);
    await page.mouse.up();
    await page.getByRole("button", { name: "Pause playback" }).click();
  }
}

async function inspectLayout(page, id) {
  const report = await page.evaluate(() => {
    const text = document.body.innerText;
    const nan = /\bNaN\b/.test(text);
    const detail = document.getElementById("specimen-detail");
    const overflow = [];
    if (detail) {
      const nodes = detail.querySelectorAll("svg, canvas, button, input, pre");
      for (const node of nodes) {
        const rect = node.getBoundingClientRect();
        const hidden = node.getAttribute("aria-hidden") === "true" || node.closest("[aria-hidden='true']");
        if (!hidden && (rect.width < 1 || rect.height < 1)) {
          overflow.push(`${node.tagName} collapsed`);
        }
      }
    }
    const canvases = [...document.querySelectorAll("canvas")].map((canvas) => ({
      w: canvas.width,
      h: canvas.height,
      cw: canvas.clientWidth,
      ch: canvas.clientHeight,
    }));
    return { nan, overflow, canvases, title: document.querySelector("h2")?.textContent ?? "" };
  });
  assert(!report.nan, `${id} rendered NaN`);
  assert(report.overflow.length === 0, `${id} collapsed nodes: ${report.overflow.join(", ")}`);
  return report;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const failures = [];

  for (const specimen of specimens) {
    const errors = [];
    const onConsole = (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    };
    const onPageError = (error) => errors.push(error.message);
    page.on("console", onConsole);
    page.on("pageerror", onPageError);
    try {
      await page.goto(`${BASE}/t/${specimen.id}`, { waitUntil: "networkidle" });
      await page.getByRole("heading", { name: specimen.name, exact: true }).waitFor();
      await page.getByText("Live explainer").waitFor();
      await page.waitForTimeout(400);
      await interact(page, specimen.id);
      await page.waitForTimeout(250);
      const layout = await inspectLayout(page, specimen.id);
      assert(layout.title === specimen.name, `${specimen.id} heading mismatch: ${layout.title}`);
      const prompt = await page.locator("pre").innerText();
      assert(prompt.length > 20, `${specimen.id} prompt recipe missing`);
      const shot = path.join(OUT, `${specimen.id}.png`);
      await page.screenshot({ path: shot, fullPage: true });
      const serious = errors.filter(
        (text) =>
          !text.includes("Download the React DevTools") &&
          !text.includes("React Router Future Flag"),
      );
      assert(serious.length === 0, `${specimen.id} console errors: ${serious.join(" | ")}`);
      console.log(`ok ${specimen.id}`);
    } catch (error) {
      failures.push(`${specimen.id}: ${error instanceof Error ? error.message : String(error)}`);
      await page.screenshot({ path: path.join(OUT, `${specimen.id}-fail.png`), fullPage: true }).catch(() => {});
      console.error(`fail ${specimen.id}: ${error instanceof Error ? error.message : error}`);
    } finally {
      page.off("console", onConsole);
      page.off("pageerror", onPageError);
    }
  }

  await browser.close();
  await writeFile(path.join(OUT, "report.json"), JSON.stringify({ failures }, null, 2));
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exit(1);
  }
  console.log(`passed ${specimens.length} specimens`);
}

await main();
