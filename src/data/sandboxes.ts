import type { SpecimenId } from "@/data/terms";
import { countSizes, type TileSize } from "@/lib/bento";
import { fillNames } from "@/lib/brutal";
import { hslToHex } from "@/lib/color";
import { brokenParts } from "@/lib/degradation";
import { describeEasing } from "@/lib/easing";
import { INKS, screenAngles } from "@/lib/halftone";
import { inFrames } from "@/lib/hitstop";
import { flashTime } from "@/lib/impactFrame";
import { wayTo } from "@/lib/scent";
import { EMPTY_CAUSES, EMPTY_TONES, emptyPrompt, shuffleEmpty } from "@/lib/emptyState";
import { describeMaterial } from "@/lib/material";
import { MESH_HOME, placeName } from "@/lib/meshGradient";
import { shades } from "@/lib/neumorph";
import { OCCLUSIONS, reflectionKept } from "@/lib/specularOcclusion";
import {
  choice,
  color,
  live,
  range,
  sandbox,
  stage,
  text,
  toggle,
  type Sandbox,
} from "@/lib/params";
import { tooQuick } from "@/lib/skeleton";
import { springFeel } from "@/lib/spring";
import { bounceSeconds } from "@/lib/squash";
import { columns, steps as staggerSteps, total as staggerTotal } from "@/lib/stagger";
import { weakestColor } from "@/lib/terminal";
import { RATIO_NAMES, RATIOS, scale } from "@/lib/typeScale";
import { leadBlock } from "@/lib/wireframe";

const list = new Intl.ListFormat("en-GB");
const EVEN_GRID: TileSize[] = ["1x1", "1x1", "1x1", "1x1", "1x1", "1x1"];
const BENTO: TileSize[] = ["2x2", "1x1", "1x1", "1x2", "1x2", "2x1"];

// 0 degrees is from the right.
function lightFrom(degrees: number) {
  const names = ["the right", "the top right", "above", "the top left", "the left", "the bottom left", "below", "the bottom right"];
  return names[Math.round(degrees / 45) % 8];
}

// One entry per term. Its settings draw the panel, drive the demo and fill in the prompt, so the
// three can't disagree. Wrap every value that follows a setting in ${...}.
export const sandboxes = {
  wireframe: sandbox({
    params: {
      screen: choice("Screen", ["Dashboard", "Product", "Sign-up"], "Dashboard"),
      fidelity: choice("Fidelity", ["Lo-fi", "Mid-fi", "Hi-fi"], "Mid-fi", {
        hint: "How finished it looks. The layout never moves.",
      }),
      notes: toggle("Numbered notes", true, { hint: "Marks what matters, in reading order." }),
      lead: stage("Main thing on the screen", "action", "title"),
    },
    presets: {
      "First sketch": { fidelity: "Lo-fi", notes: false },
      "Ready to discuss": { fidelity: "Mid-fi", notes: true },
      "Final mockup": { fidelity: "Hi-fi", notes: false },
    },
    prompt: (v) => {
      const kind = {
        "Lo-fi": live`a ${"low-fidelity wireframe"} of the ${v.screen.toLowerCase()} screen: ${"plain boxes and lines, no real text, no color"}`,
        "Mid-fi": live`a ${"mid-fidelity wireframe"} of the ${v.screen.toLowerCase()} screen: ${"grayscale, real labels, no color"}`,
        "Hi-fi": live`a ${"high-fidelity mockup"} of the ${v.screen.toLowerCase()} screen: ${"final color, type, spacing and real content"}`,
      }[v.fidelity];
      const lead = leadBlock(v.screen, v.lead).name;
      return v.notes
        ? live`Create ${kind}, ${"with numbered annotations"} in reading order. Make the ${lead} the main thing on the screen.`
        : live`Create ${kind}, ${"without annotations"}. Make the ${lead} the main thing on the screen.`;
    },
  }),

  "visual-hierarchy": sandbox({
    params: {
      headline: text("Headline text", "Launch week", { maxLength: 32 }),
      scale: range("Headline size", {
        min: 1,
        max: 2.4,
        step: 0.1,
        initial: 1.6,
        unit: "x",
        hint: "Compared with the body text.",
      }),
      weight: range("Headline weight", { min: 400, max: 700, step: 100, initial: 600 }),
      support: choice("Supporting text", ["Full", "Softer", "Muted"], "Muted", {
        hint: "Even Muted has enough contrast to read, at least 4.5 to 1.",
      }),
      single: toggle("One main button", true, { hint: "Off gives both buttons the same color." }),
      squint: toggle("Squint test", false, { view: true, hint: "Blurs the detail so only the order is left." }),
    },
    presets: {
      "Clear leader": { scale: 1.8, weight: 700, support: "Muted", single: true },
      "Everything shouts": { scale: 1.2, weight: 700, support: "Full", single: false },
      "Nothing leads": { scale: 1, weight: 400, support: "Full", single: false },
    },
    prompt: (v, t) => {
      const support = {
        Full: live`supporting text at ${"full strength"}`,
        Softer: live`a ${"slightly softer"} secondary tier`,
        Muted: live`a clear secondary tier, ${"muted"} metadata`,
      }[v.support];
      const action = v.single ? "a single high-contrast primary action" : "two actions of equal weight";
      return live`Strengthen the visual hierarchy: make “${v.headline || "the headline"}” the one dominant headline at ${t.scale} the body size and weight ${t.weight}, with ${support} and ${action}. It should pass the squint test.`;
    },
  }),

  "type-scale": sandbox({
    params: {
      base: range("Base size", { min: 14, max: 20, step: 1, initial: 16, unit: "px" }),
      ratio: choice("Ratio", RATIOS, "1.25"),
      steps: range("Steps above body", { min: 2, max: 5, step: 1, initial: 4 }),
      round: toggle("Round to whole pixels", true),
    },
    presets: {
      "App UI": { base: 16, ratio: "1.2", steps: 3, round: true },
      Editorial: { base: 18, ratio: "1.333", steps: 4, round: true },
      Poster: { base: 16, ratio: "1.618", steps: 3, round: true },
      "Too flat": { base: 16, ratio: "1.125", steps: 4, round: true },
    },
    prompt: (v, t) => {
      const sizes = scale(v.base, Number(v.ratio), v.steps, v.round).join(" / ");
      const rounded = v.round ? live`, ${"rounded to whole pixels"}` : live``;
      return live`Set the type on a modular scale: base ${t.base}, ratio ${v.ratio} (${RATIO_NAMES[v.ratio]}), ${t.steps} steps above body and one below: ${sizes} px${rounded}. Use only these sizes.`;
    },
  }),

  "bento-grid": sandbox({
    params: {
      columns: range("Columns", { min: 3, max: 6, step: 1, initial: 4 }),
      gap: range("Gap", { min: 0, max: 24, step: 2, initial: 12, unit: "px" }),
      radius: range("Corner radius", { min: 0, max: 28, step: 2, initial: 16, unit: "px" }),
      tiles: stage<TileSize[]>("Tile sizes", BENTO, EVEN_GRID),
    },
    presets: {
      Bento: { columns: 4, gap: 12, radius: 16, tiles: BENTO },
      "Even grid": { columns: 3, gap: 12, radius: 16, tiles: EVEN_GRID },
      "Tight and sharp": { columns: 4, gap: 4, radius: 4, tiles: BENTO },
    },
    prompt: (v, t) => {
      const heroes = v.tiles.filter((size) => size === "2x2").length;
      const lead =
        heroes === 0 ? "Use no hero tile" : heroes === 1 ? "Lead with the 2x2 hero tile" : "Let the 2x2 tiles share the lead";
      return live`Lay the features out as a bento grid: ${t.columns} columns with ${countSizes(v.tiles)} tiles, ${t.gap} gaps and a consistent ${t.radius} corner radius. ${lead} and leave no empty cells.`;
    },
  }),

  "skeleton-screen": sandbox({
    params: {
      effect: choice("Movement", ["None", "Pulse", "Shimmer"], "Shimmer"),
      match: choice("Shapes", ["Rough blocks", "Match the content"], "Match the content"),
      time: range("Loading takes", { min: 0.3, max: 4, step: 0.1, initial: 1.5, unit: " s" }),
      lines: range("Text lines", { min: 1, max: 4, step: 1, initial: 2 }),
    },
    presets: {
      "Feed card": { effect: "Shimmer", match: "Match the content", time: 1.5, lines: 2 },
      Calm: { effect: "Pulse", match: "Match the content", time: 1.5, lines: 2 },
      "Layout jump": { effect: "Shimmer", match: "Rough blocks", time: 1.5, lines: 2 },
      "Too quick to bother": { effect: "Shimmer", match: "Match the content", time: 0.3, lines: 2 },
    },
    prompt: (v, t) => {
      const lines = live`${t.lines} ${v.lines === 1 ? "line" : "lines"} of text`;
      const rough = v.match === "Rough blocks";
      const shapes = rough
        ? live`${"are only a few rough bars"}, not matched to the content and its ${lines}`
        : live`${"match the content’s layout line for line"}, including its ${lines}`;
      const movement = {
        None: "with no movement",
        Pulse: "with a soft pulse",
        Shimmer: "with a shimmer sweeping across",
      }[v.effect];
      const swap = rough
        ? live`Swap in the real content when it arrives, ${"even though the layout will jump"}.`
        : live`Swap in the real content in place, ${"so nothing shifts"}.`;
      const calm =
        v.effect === "None" ? "" : live` ${"Stop the movement for people who ask for reduced motion."}`;
      if (tooQuick(v.time)) {
        return live`Loads take about ${t.time}, ${"too short for a skeleton screen: show nothing until the content is there"}. If a load runs past a second, show gray placeholders that ${shapes}, ${movement}. ${swap}${calm}`;
      }
      return live`While the content loads, show a skeleton screen: gray placeholders that ${shapes}, ${movement}, for loads of about ${t.time}. ${swap} Skip the skeleton when the wait is under a second.${calm}`;
    },
  }),

  "nine-patch": sandbox({
    params: {
      width: range("Panel width", { min: 100, max: 290, step: 2, initial: 240, unit: "px" }),
      height: range("Panel height", { min: 48, max: 96, step: 2, initial: 64, unit: "px" }),
      corner: range("Corner size", {
        min: 4,
        max: 24,
        step: 1,
        initial: 12,
        unit: "px",
        hint: "The part of the image that must never stretch.",
      }),
      guides: toggle("Show the nine parts", true, { view: true }),
    },
    presets: {
      Button: { width: 132, height: 48, corner: 10 },
      "Chat bubble": { width: 220, height: 84, corner: 22 },
      Banner: { width: 290, height: 48, corner: 6 },
    },
    prompt: (_, t) =>
      live`Build this panel as a nine-patch: fixed ${t.corner} corners, stretchable edges and center, so it resizes to ${t.width} by ${t.height} without warping its border.`,
  }),

  "rice-the-design": sandbox({
    params: {
      bg: color("Background", "#0b1220"),
      fg: color("Text", "#e5e7eb"),
      accent: color("Accent", "#3b82f6"),
      ok: color("Success", "#34d399"),
      warn: color("Warning", "#fbbf24"),
      border: choice("Border", ["Square", "Rounded", "Double"], "Rounded"),
      symbol: text("Prompt symbol", "❯", { maxLength: 3 }),
      status: toggle("Status line", true),
    },
    presets: {
      Riced: { bg: "#0b1220", fg: "#e5e7eb", accent: "#3b82f6", ok: "#34d399", warn: "#fbbf24", border: "Rounded", symbol: "❯", status: true },
      Default: { bg: "#ffffff", fg: "#374151", accent: "#4b5563", ok: "#4b5563", warn: "#4b5563", border: "Square", symbol: "$", status: false },
      Ink: { bg: "#111827", fg: "#f9fafb", accent: "#60a5fa", ok: "#93c5fd", warn: "#fb7185", border: "Double", symbol: "λ", status: true },
      Amber: { bg: "#1a1206", fg: "#ffcf7d", accent: "#ff9f1c", ok: "#e9c46a", warn: "#ff6b35", border: "Square", symbol: ">", status: true },
    },
    shuffle: (random) => {
      const hue = random() * 360;
      const dark = random() < 0.75;
      return {
        bg: hslToHex(hue, 35, dark ? 9 : 95),
        fg: hslToHex(hue, 25, dark ? 88 : 18),
        accent: hslToHex(hue + 150 + random() * 60, 85, dark ? 66 : 36),
        ok: hslToHex(130 + random() * 40, 55, dark ? 64 : 28),
        warn: hslToHex(25 + random() * 30, 90, dark ? 64 : 30),
        border: (["Square", "Rounded", "Double"] as const)[Math.floor(random() * 3)],
        symbol: ["❯", "λ", "$", ">", "→"][Math.floor(random() * 5)],
        status: random() < 0.8,
      };
    },
    prompt: (v, t) => {
      const weakest = weakestColor(v);
      return live`Rice the terminal UI: a cohesive palette with ${t.bg} background, ${t.fg} text, ${t.accent} accent, ${t.ok} for success and ${t.warn} for warnings, ${v.border.toLowerCase()} box-drawing borders, ${v.status ? "a segmented status line" : "no status line"} and a “${v.symbol || "$"}” prompt symbol instead of default ANSI colors.${weakest.ratio >= 4.5 ? "" : live` ${`Raise the ${weakest.name} color to at least 4.5 to 1 against the background.`}`}`;
    },
  }),

  "empty-state": sandbox({
    params: {
      cause: choice("Why it is empty", EMPTY_CAUSES, "First use"),
      art: toggle("Illustration", true),
      explain: toggle("Explanation", true),
      action: toggle("Action button", true, { hint: "“All done” has no button: nothing is left to do." }),
      tone: choice("Voice", EMPTY_TONES, "Plain"),
    },
    presets: {
      Helpful: { cause: "First use", art: true, explain: true, action: true, tone: "Plain" },
      Bare: { art: false, explain: false, action: false, tone: "Plain" },
      "Empty search": { cause: "No results", art: true, explain: true, action: true, tone: "Plain" },
      "Caught up": { cause: "All done", art: true, explain: true, action: true, tone: "Friendly" },
    },
    shuffle: shuffleEmpty,
    prompt: (v) => emptyPrompt(v),
  }),

  affordance: sandbox({
    params: {
      border: toggle("Border", true),
      shadow: toggle("Shadow", true),
      lift: toggle("Hover lift", true, { hint: "A thing rises a little when your pointer is over it." }),
      cursor: toggle("Pointer cursor", true),
      icon: toggle("Icon", true),
      focus: toggle("Focus ring", true, { hint: "The outline that shows keyboard users where they are. Keep it." }),
    },
    presets: {
      Clear: { border: true, shadow: true, lift: true, cursor: true, icon: true, focus: true },
      Hidden: { border: false, shadow: false, lift: false, cursor: false, icon: false, focus: false },
      "Flat but fair": { border: true, shadow: false, lift: false, cursor: true, icon: true, focus: true },
    },
    prompt: (v) => {
      const cues = [
        v.border && "border",
        v.shadow && "shadow",
        v.lift && "hover lift",
        v.cursor && "pointer cursor",
        v.icon && "icon",
        v.focus && "focus ring",
      ].filter((cue): cue is string => Boolean(cue));
      const signs = cues.length
        ? live`Add clear signifiers so those actions are discoverable: ${list.format(cues)}.`
        : live`${"Add no signifiers yet"}, so I can test how hard the actions are to find.`;
      return live`Separate affordance from signifiers. Keep the real affordances: the control can be clicked, dragged or edited. ${signs}`;
    },
  }),

  "progressive-disclosure": sandbox({
    params: {
      first: range("Options up front", { min: 1, max: 6, step: 1, initial: 3 }),
      style: choice("The rest is", ["All visible", "Behind Advanced", "In steps"], "Behind Advanced"),
      summary: toggle("Summarize what is hidden", true),
    },
    presets: {
      "Simple first": { first: 3, style: "Behind Advanced", summary: true },
      "Wall of options": { first: 3, style: "All visible", summary: true },
      Wizard: { first: 3, style: "In steps", summary: true },
      "Too hidden": { first: 1, style: "Behind Advanced", summary: false },
    },
    // With all visible the summary has no say, so a draw that changed only it would seem to do nothing.
    shuffle: (random) => {
      const style = (["All visible", "Behind Advanced", "In steps"] as const)[Math.floor(random() * 3)];
      const first = 1 + Math.floor(random() * 6);
      return style === "All visible" ? { first, style } : { first, style, summary: random() < 0.5 };
    },
    prompt: (v, t) => {
      // Only three is what most people change in the picture, so other counts must not say so.
      const lead = v.first < 3 && v.style !== "All visible" ? "only the" : "the";
      const up =
        v.first === 3
          ? live`${`the ${t.first} options`} most people change`
          : live`${`${lead} ${v.first === 1 ? "most used option" : `${t.first} most used options`}`}`;
      const rest = 10 - v.first;
      if (v.style === "All visible") {
        return live`${"Don\u2019t use"} progressive disclosure on this form: ${"show all 10 options at once"}, with ${up} at the top and the other ${rest} below a divider.`;
      }
      if (v.style === "In steps") {
        const more = Math.ceil(10 / v.first) - 1;
        const where =
          more === 1
            ? live`${"a second step"}`
            : live`${more} more steps of ${v.first === 1 ? "one option each" : `up to ${v.first} options each`}`;
        const note = v.summary ? live` and ${`a one-line summary of the values on the other ${more === 1 ? "step" : "steps"}`}` : "";
        return live`Use progressive disclosure on this form: show ${up} on the first step, and put the other ${rest} on ${where}, with Next and Back buttons${note}. Nothing required or risky may be hidden.`;
      }
      const note = v.summary ? live`, ${"with a one-line summary of their current values while it is closed"}` : "";
      return live`Use progressive disclosure on this form: show ${up}, and put the other ${rest} behind ${"an \u201cAdvanced\u201d section that opens in place"}${note}. Nothing required or risky may be hidden.`;
    },
  }),

  "coyote-time": sandbox({
    wide: true,
    params: {
      grace: range("Grace window", {
        min: 0,
        max: 250,
        step: 10,
        initial: 120,
        unit: "ms",
        hint: "How long a late press still counts.",
      }),
      speed: choice("Playback speed", ["Slow motion", "Full speed"], "Slow motion", { view: true }),
    },
    presets: { "No mercy": { grace: 0 }, Tight: { grace: 60 }, Forgiving: { grace: 200 } },
    prompt: (v, t) =>
      v.grace === 0
        ? live`Use ${"no coyote time"}: ${"stop accepting the action the moment"} the user leaves the valid zone.`
        : live`Add coyote time: keep accepting the action for ${t.grace} after the user leaves the valid zone, so near misses still register.`,
  }),

  "input-buffering": sandbox({
    wide: true,
    params: {
      window: range("Buffer window", {
        min: 0,
        max: 300,
        step: 10,
        initial: 120,
        unit: "ms",
        hint: "How early a press may come and still count.",
      }),
      speed: choice("Speed", ["Slow motion", "Full speed"], "Slow motion", {
        view: true,
        hint: "Slow motion gives you time to hit the window.",
      }),
    },
    presets: { None: { window: 0 }, Tight: { window: 60 }, Forgiving: { window: 150 }, "Too long": { window: 300 } },
    prompt: (v, t) =>
      v.window === 0
        ? live`Use ${"no input buffering"} for the jump: a press counts ${"only once the character is on the ground"}. ${"Ignore a press made in the air, even one frame early"}.`
        : live`Add input buffering to the jump: remember a jump press for ${t.window}. If the character lands within that time, jump on the first frame on the ground. Forget the press once that time has passed, or once it has been used.`,
  }),

  hitstop: sandbox({
    wide: true,
    params: {
      light: range("Stop on a light hit", { min: 0, max: 150, step: 10, initial: 60, unit: " ms" }),
      heavy: range("Stop on a heavy hit", { min: 0, max: 500, step: 10, initial: 160, unit: " ms" }),
      who: choice("What stands still", ["Attacker and target", "Whole picture"], "Attacker and target"),
      shiver: toggle("Shake the one who is hit", true),
      speed: choice("Playback speed", ["Slow motion", "Full speed"], "Full speed", { view: true }),
    },
    presets: {
      None: { light: 0, heavy: 0 },
      Snappy: { light: 40, heavy: 90 },
      Heavy: { light: 70, heavy: 240 },
      "Too long": { light: 150, heavy: 500 },
    },
    prompt: (v, t) => {
      if (v.light === 0 && v.heavy === 0) {
        return live`Use ${"no hitstop"} in this fight: when a hit lands, ${"nothing pauses"}, and the swing goes straight through.`;
      }
      const long = (ms: number, text: string) => live`${`${text} (about ${inFrames(ms)})`}`;
      const both = v.light > 0 && v.heavy > 0;
      const times = both
        ? live`${long(v.light, t.light)} on a light hit and ${long(v.heavy, t.heavy)} on a heavy one`
        : v.heavy > 0
          ? live`${long(v.heavy, t.heavy)} on a heavy hit, and ${"not at all on a light one"}`
          : live`${long(v.light, t.light)} on a light hit, and ${"not at all on a heavy one"}`;
      const who =
        v.who === "Whole picture"
          ? live`${"the whole picture, background and sparks too,"}`
          : live`${"the attacker and the target"}`;
      const rest = v.who === "Whole picture" ? live`` : live` ${"Everything around them keeps moving."}`;
      const shiver = v.shiver ? live` ${"Shake the one who is hit a little, side to side, while it is frozen."}` : live``;
      return live`Add hitstop to the hits in this game, which runs at 60 frames a second. The moment a hit lands, freeze ${who} for ${times}. Then carry on at full speed.${rest}${shiver} Remember a button pressed during the stop, so that no press is lost.`;
    },
  }),

  "information-scent": sandbox({
    params: {
      goal: choice("What you came for", ["Send shoes back", "Find a late parcel", "Clean muddy shoes"], "Send shoes back"),
      naming: choice("Link names", ["Vague", "Clever", "Clear"], "Clear"),
      lines: toggle("A line under each link", true),
      marks: toggle("Mark the words that help", false, { view: true }),
    },
    presets: {
      "Strong scent": { naming: "Clear", lines: true },
      "Names only": { naming: "Clear", lines: false },
      "Office words": { naming: "Vague", lines: false },
      "Too funny": { naming: "Clever", lines: false },
    },
    prompt: (v) => {
      const { section, example } = wayTo(v.goal);
      const { Clear, Vague, Clever } = section.names;
      const line = v.lines
        ? live`${`Put one line under each link that names what is behind it, like “${section.line}”`}`
        : live`${"Show the names alone, with no line under them."}`;
      const test = live`Then test it: ${example} must see where to click ${"at a glance"}.`;
      if (v.naming === "Vague") {
        return live`Give the links of this help center ${v.lines ? "names with no information scent" : "no information scent"}: use ${`broad names that would fit anything, like “${Vague}” for ${Clear.toLowerCase()}`}. ${line} Expect ${example} to ${v.lines ? "read every line" : "guess, open a page and go back"}.`;
      }
      if (v.naming === "Clever") {
        return live`Give the links of this help center ${v.lines ? "names with a weak information scent" : "a weak information scent"}: use ${`playful names that make sense only afterwards, like “${Clever}” for ${Clear.toLowerCase()}`}. ${line} Expect ${example} to ${v.lines ? "read every line" : "guess, open a page and go back"}.`;
      }
      return live`Give the links of this help center a strong information scent. Name each one ${`after what people find behind it, in the words they would use, like “${Clear}” and not “${Vague}”`}. Put the word that matters first, and repeat it in the heading of the page behind the link. ${line} ${test}`;
    },
  }),

  "graceful-degradation": sandbox({
    params: {
      plan: choice("When a part fails", ["Error page", "Leave a hole", "Step down"], "Step down"),
      booking: toggle("Booking is down", true),
      map: toggle("Map is down", true),
      photo: toggle("Photo is down", false),
      reviews: toggle("Reviews are down", false),
    },
    presets: {
      "All is well": { booking: false, map: false, photo: false, reviews: false },
      "One bad day": { plan: "Step down", booking: true, map: false, photo: false, reviews: true },
      "Everything is down": { plan: "Step down", booking: true, map: true, photo: true, reviews: true },
      "No plan": { plan: "Error page", booking: false, map: true, photo: false, reviews: false },
    },
    prompt: (v) => {
      const down = brokenParts(v).map(({ name }) => name);
      const now = down.length
        ? live`Right now ${`${list.format(down)} ${down.length > 1 || v.reviews ? "are" : "is"} down`}.`
        : live`Right now ${"every part works"}.`;
      if (v.plan === "Error page") {
        return live`Build this restaurant page ${"without graceful degradation"}: when any part fails, ${"replace the whole page with an error message"}. ${now}`;
      }
      if (v.plan === "Leave a hole") {
        return live`Build this restaurant page ${"without graceful degradation"}: load every part on its own, and ${"leave an empty box where one fails"}. ${now}`;
      }
      const simpler = [
        v.booking && "For the booking form, show the phone number and until when someone answers.",
        v.map && "For the map, show the address and a button that copies it.",
        v.photo && "For the photo, say in words what it shows.",
        v.reviews && "For the reviews, show the last score you saved, with its date.",
      ].filter((line): line is string => Boolean(line));
      const plan = simpler.length ? live`${simpler.join(" ")}` : live`${"Prepare one for each part before it is needed."}`;
      return live`Build this restaurant page with graceful degradation. Load every part on its own, so that one failure never takes the others down. When a part fails, ${"put something simpler in its place that does the same job"}, and say in a few words what is missing. ${now} ${plan} Never show old data as if it were new.`;
    },
  }),

  "perceived-latency": sandbox({
    params: {
      seconds: range("The search takes", { min: 0.2, max: 12, step: 0.2, initial: 3, unit: " s" }),
      answers: toggle("Button answers at once", true),
      sign: choice("While it works", ["Nothing", "Spinner", "Progress bar", "Skeleton"], "Progress bar"),
      pieces: toggle("Show flights as they come", true),
    },
    presets: {
      Silent: { seconds: 3, answers: false, sign: "Nothing", pieces: false },
      "Spinner only": { seconds: 3, answers: true, sign: "Spinner", pieces: false },
      "Keeps talking": { seconds: 6, answers: true, sign: "Progress bar", pieces: true },
      "Quick already": { seconds: 0.6, answers: true, sign: "Nothing", pieces: false },
    },
    prompt: (v, t) => {
      const wait = live`The real wait is about ${t.seconds}`;
      if (!v.answers && v.sign === "Nothing" && !v.pieces) {
        return live`Do ${"nothing about the perceived latency"} of this flight search. ${wait}, and ${"nothing changes on screen until every flight is there"}.`;
      }
      const answer = v.answers
        ? live`${"Answer the press within 0.1 seconds: the button changes to “Searching…”."}`
        : live`${"The button itself does not change."}`;
      const sign = {
        Nothing: "Show no sign of the work itself.",
        Spinner: "Show a spinner with a few words while it works.",
        "Progress bar": "Show a progress bar that counts the airlines that have answered. It must never run ahead of the real work.",
        Skeleton: "Show gray shapes where the flights will be.",
      }[v.sign];
      const flights = v.pieces
        ? "Add each flight the moment it arrives, below the others so that nothing jumps, and let people pick it right away."
        : "Show the flights together once the last one is in.";
      return live`Lower the perceived latency of this flight search. ${wait} and cannot get shorter. ${answer} ${sign} ${flights} If the search fails, take the waiting sign away, say so, and offer Try again.`;
    },
  }),

  "spatial-flow": sandbox({
    params: {
      depth: range("Shrink per layer", {
        min: 0,
        max: 20,
        step: 1,
        initial: 8,
        unit: "%",
        hint: "How far back each older screen looks.",
      }),
      lift: range("Lift per layer", {
        min: 0,
        max: 32,
        step: 2,
        initial: 16,
        unit: "px",
        hint: "How much of the older screen peeks out on top.",
      }),
      entry: choice("New screens come from", ["Front", "Right", "Below"], "Front"),
    },
    presets: {
      Subtle: { depth: 4, lift: 10, entry: "Front" },
      "Deep stack": { depth: 14, lift: 26, entry: "Below" },
      "No depth": { depth: 0, lift: 0, entry: "Right" },
    },
    prompt: (v, t) => {
      const from = { Front: "from the front", Right: "from the right", Below: "from below" }[v.entry];
      const push = [
        v.depth > 0 && `scaling it down by ${t.depth}`,
        v.lift > 0 && `lifting it ${t.lift}`,
      ].filter((part): part is string => Boolean(part));
      const back = push.length
        ? live`Forward pushes the current layer back, ${push.join(" and ")}`
        : live`Forward ${"leaves the current layer where it is"}`;
      return live`Use spatial flow: Browse, Detail and Edit sit on layers in depth. ${back}, and the next one arrives ${from}. Back reverses the same path. Keep the direction consistent.`;
    },
  }),

  "optimistic-ui": sandbox({
    params: {
      delay: range("Server answers after", { min: 0, max: 3, step: 0.1, initial: 1.2, unit: " s" }),
      fails: toggle("Requests fail", false),
      pending: toggle("Mark what is unsaved", true, {
        hint: "Off: a change looks saved, so a failure comes as a surprise.",
      }),
    },
    presets: {
      "Fast network": { delay: 0.2, fails: false },
      "Slow network": { delay: 2.5, fails: false },
      Flaky: { delay: 1.2, fails: true },
    },
    prompt: (v, t) => {
      const wait = v.delay === 0 ? live`${"it answers at once"}` : live`about ${t.delay}`;
      const mark = v.pending
        ? live`${"Mark it as unsaved"} until the answer arrives.`
        : live`${"Let it look final at once, with no unsaved mark"}.`;
      const flaky = v.fails ? live` ${"Requests are failing right now, so test that path first"}.` : live``;
      return live`Make this update optimistic: show the change the moment it is pressed, without waiting for the server (${wait} here). ${mark} If the request fails, put the old state back, say what went wrong next to the item, and offer Try again.${flaky} Never do this for payments or anything that cannot be taken back.`;
    },
  }),

  sandbox: sandbox({
    params: {
      label: text("Button text", "Buy now", { maxLength: 18 }),
      fill: color("Button color", "#2563eb"),
      radius: range("Corner radius", { min: 0, max: 24, step: 1, initial: 8, unit: "px" }),
      padding: range("Side padding", { min: 8, max: 40, step: 2, initial: 18, unit: "px" }),
      isolated: toggle("Isolated", true, {
        hint: "The wall around the sandbox. Turn it off and watch the live site.",
      }),
    },
    presets: {
      "Friendly pill": { label: "Get yours", fill: "#15803d", radius: 24, padding: 28 },
      "Sharp and dark": { label: "Buy now", fill: "#111827", radius: 0, padding: 22 },
      "Risky idea": { label: "BUY!!!", fill: "#dc2626", radius: 3, padding: 40 },
    },
    prompt: (v, t) => {
      const rules = v.isolated
        ? live`${"Edit a private copy with sample data"}, show the result at once, and ${"change the live version only when I press Publish"}. Add a Reset that puts the copy back.`
        : live`${"Apply every edit straight to the live version"}, ${"with no private copy and no Publish step"}. Warn me that visitors will see half-finished work.`;
      return live`Build a sandbox where I can try changes to the button: text “${v.label || "Button"}”, color ${t.fill}, ${t.radius} corners and ${t.padding} side padding. ${rules}`;
    },
  }),

  parallax: sandbox({
    params: {
      depth: range("Depth", {
        min: 0,
        max: 100,
        step: 10,
        initial: 60,
        unit: "%",
        hint: "How much slower the far layers are. At 0 the scene is flat.",
      }),
      layers: range("Layers", { min: 2, max: 5, step: 1, initial: 4 }),
      axis: choice("Moves along", ["Sideways", "Both ways"], "Sideways"),
      // Where you look from is not part of what you would ask for.
      position: { ...stage("View", { x: 50, y: 40 }, { x: -50, y: 0 }), view: true },
    },
    presets: {
      Subtle: { depth: 30, axis: "Sideways" },
      Storybook: { depth: 60, layers: 5, axis: "Sideways" },
      Flat: { depth: 0, axis: "Sideways" },
      Seasick: { depth: 100, axis: "Both ways" },
    },
    prompt: (v, t) => {
      // The same floor as farSpeed in lib/parallax, which its test holds this to.
      const far = Math.max(0.05, (100 - v.depth) / 100);
      const slowest = far.toFixed(Math.round(far * 100) % 10 === 0 ? 1 : 2);
      const rule =
        v.depth === 0
          ? live`every layer moves the full distance, ${"all at the same speed, so the scene stays flat"}`
          : v.layers === 2
            ? live`the near layer moves the full distance and the far one only ${slowest} times as far`
            : live`the nearest layer moves the full distance and each layer behind it less, down to ${slowest} times for the farthest`;
      const way = v.axis === "Sideways" ? "sideways only" : "both sideways and up and down";
      return live`Add parallax with ${t.layers} layers: when the view moves, ${rule}. Move the layers ${way}. Tie the movement to the person's own scroll or pointer, never to a timer, and turn it off for people who ask for reduced motion.`;
    },
  }),

  "impact-frame": sandbox({
    params: {
      frames: range("Impact frames", { min: 0, max: 3, step: 1, initial: 1 }),
      look: choice("Look of the hit", ["Black and white", "Flipped colors", "Two colors"], "Black and white"),
      lines: toggle("Speed lines", true),
      bids: toggle("Also on every bid", false),
      speed: choice("Playback", ["Slow motion", "Full speed"], "Full speed", { view: true }),
    },
    presets: {
      "One frame": { frames: 1, look: "Black and white", lines: true, bids: false },
      Comic: { frames: 2, look: "Two colors", lines: true, bids: false },
      "No impact": { frames: 0, bids: false },
      "Too much": { frames: 3, bids: true },
    },
    // Without a frame there is no look to talk about, and two draws in a row could ask for the same thing.
    shuffle: (random) => ({
      frames: 1 + Math.floor(random() * 3),
      look: (["Black and white", "Flipped colors", "Two colors"] as const)[Math.floor(random() * 3)],
      lines: random() < 0.5,
      bids: random() < 0.5,
    }),
    prompt: (v) => {
      if (v.frames === 0) {
        const bids = v.bids ? "The same goes for every new bid." : "On a new bid only the number jumps.";
        return live`Bring the “SOLD” stamp down on this auction card ${"without an impact frame"}: ${"the card gives way a little when it lands, and keeps its normal colors all the time"}. ${bids}`;
      }
      const count = v.frames === 1 ? "1 frame" : `${v.frames} frames`;
      const look = {
        "Black and white": "in pure black and white, with light and dark swapped",
        "Flipped colors": "with every color flipped, like a photo negative",
        "Two colors": "in two flat colors, black on yellow",
      }[v.look];
      const lines = v.lines ? "with thin lines that point at the stamp" : "with no extra lines";
      const bids = v.bids
        ? "Do the same on every new bid."
        : "Keep it for the sale: on a new bid only the number jumps.";
      return live`Add an impact frame when the “SOLD” stamp lands on this auction card. For ${`${count} at 24 a second, about ${flashTime(v.frames)} ms`}, show the whole card ${look}, ${lines}. Let nothing move while it shows, then go straight back to normal and let the card settle. ${bids} Never flash more than three times in a second, and leave the flash out for people who ask for less motion.`;
    },
  }),

  shader: sandbox({
    params: {
      models: choice("Models", ["Unlit", "Phong", "Toon"], "Phong", {
        hint: "Unlit is only the color. Phong and Toon add light.",
      }),
      ground: choice("Ground", ["Unlit", "fBm"], "fBm", {
        hint: "The hills are in the shader. The model is a flat sheet.",
      }),
      sky: choice("Sky", ["Unlit", "Cubemap"], "Cubemap"),
      wire: toggle("Wireframe", false, { view: true }),
    },
    presets: {
      "All unlit": { models: "Unlit", ground: "Unlit", sky: "Unlit" },
      Natural: { models: "Phong", ground: "fBm", sky: "Cubemap" },
      Cartoon: { models: "Toon", ground: "fBm", sky: "Cubemap" },
    },
    prompt: (v) => {
      const models = {
        Unlit: "one plain color each and no light",
        Phong: "Phong lighting from one warm sun: ambient, diffuse and specular",
        Toon: "toon shading that snaps the sunlight to three flat shades and adds a rim light",
      }[v.models];
      const ground = {
        Unlit: "a flat sheet in one plain green",
        fBm: "a flat grid that the vertex shader lifts into hills with fBm noise, colored by height from deep water to snow",
      }[v.ground];
      const sky = {
        Unlit: "one plain blue",
        Cubemap: "a cubemap, sampled with the view direction and drawn behind everything else",
      }[v.sky];
      const uniforms = v.models === "Unlit" ? "the matrices" : "the matrices, the camera position and the sun";
      return live`Write GLSL shaders for a small 3D scene, with one vertex and fragment shader pair per object. Give the models ${models}. Make the ground ${ground}. Fill the sky with ${sky}. Pass in ${uniforms} as uniforms.`;
    },
  }),

  "fresnel-shader": sandbox({
    params: {
      power: range("Fresnel power", {
        min: 0.5,
        max: 8,
        step: 0.1,
        initial: 3,
        hint: "Higher squeezes the glow into a thinner rim.",
      }),
      base: color("Base color", "#1d4ed8"),
      rim: color("Rim color", "#bfdbfe"),
      shape: choice("Shape", ["Sphere", "Knot", "Cube"], "Sphere", {
        view: true,
        hint: "Flat faces have one angle, so a cube hardly shows it.",
      }),
    },
    presets: {
      "Soft glow": { power: 1.4, base: "#1d4ed8", rim: "#bfdbfe" },
      "Thin rim": { power: 5, base: "#1f2937", rim: "#f9fafb" },
      "Force field": { power: 2.2, base: "#04121f", rim: "#22d3ee" },
      "Hot metal": { power: 2.6, base: "#450a0a", rim: "#fb923c" },
    },
    prompt: (_, t) =>
      live`Add a Fresnel rim effect: pow(1.0 - dot(normal, viewDir), ${t.power}) mixed into the emissive color, from a ${t.base} base to a ${t.rim} rim, with a power uniform I can tweak.`,
  }),

  dithering: sandbox({
    params: {
      mode: choice("Pattern", ["None", "Bayer 4x4", "Noise"], "Bayer 4x4"),
      levels: range("Levels", {
        min: 2,
        max: 8,
        step: 1,
        initial: 4,
        hint: "How many shades the picture may use.",
      }),
      pixel: range("Pixel size", { min: 1, max: 8, step: 1, initial: 3, unit: "px" }),
      ink: color("Light color", "#8ce6ff"),
      scene: choice("Picture", ["Ball", "Gradient"], "Ball", { view: true }),
    },
    presets: {
      "1-bit": { mode: "Bayer 4x4", levels: 2, pixel: 3, ink: "#ffffff" },
      Handheld: { mode: "Bayer 4x4", levels: 4, pixel: 5, ink: "#9bbc0f" },
      "Film grain": { mode: "Noise", levels: 6, pixel: 1, ink: "#ffe8c7" },
      Banding: { mode: "None", levels: 4, pixel: 3, ink: "#8ce6ff" },
    },
    prompt: (v, t) => {
      const look = live`with ${t.levels} shades in a palette built from ${t.ink}, drawn in ${t.pixel} cells and scaled with nearest neighbor so pixels stay crisp`;
      return {
        None: live`Reduce the final color ${"without dithering"}, ${look}. ${"Let the hard bands show."}`,
        "Bayer 4x4": live`Apply ${"ordered Bayer 4x4"} dithering to the final color ${look}.`,
        Noise: live`Apply ${"random noise"} dithering to the final color ${look}.`,
      }[v.mode];
    },
  }),

  halftone: sandbox({
    params: {
      cell: range("Dot spacing", { min: 4, max: 24, step: 2, initial: 10, unit: "px" }),
      angle: range("Screen angle", { min: 0, max: 90, step: 15, initial: 45, unit: "°" }),
      shape: choice("Shape", ["Dots", "Lines"], "Dots"),
      ink: choice("Inks", ["Black", "Two colors", "Four colors"], "Black"),
    },
    presets: {
      Newsprint: { cell: 6, angle: 45, shape: "Dots", ink: "Black" },
      Comic: { cell: 14, angle: 45, shape: "Dots", ink: "Four colors" },
      "Pop art": { cell: 20, angle: 45, shape: "Dots", ink: "Two colors" },
      Engraving: { cell: 8, angle: 30, shape: "Lines", ink: "Black" },
    },
    prompt: (v, t) => {
      const dots = v.shape === "Dots";
      const one = v.ink === "Black";
      const turns = `${list.format(screenAngles(v.ink, v.angle).map(String))} degrees`;
      const sets = v.ink === "Two colors" ? "two" : "four";
      const marks = dots ? "round dots" : "straight parallel lines";
      const screens = `${sets} ${dots ? "grids" : "sets"}`;
      const layout = one
        ? live`${dots ? `${marks} on a grid` : marks} turned ${turns}`
        : live`${marks} ${dots ? "on" : "in"} ${screens}, one for each ink, turned ${turns}`;
      const size = dots ? "dot's size" : "line's thickness";
      const tone = one ? "the darkness of the picture" : "how much of its ink the picture needs";
      const follows = `each ${size} following ${tone}`;
      const inks = list.format(INKS[v.ink].map(({ name }) => name));
      const colors = one
        ? live`${`${inks} on off-white paper`}`
        : live`${inks}, in that order, on ${"off-white paper"}, with the inks mixing where they overlap`;
      const print = live`${t.cell} apart, ${follows}, printed in ${colors}`;
      return live`Render it as a halftone: ${layout}, ${print}. No gray pixels: only ink or paper.`;
    },
  }),

  "pbr-material": sandbox({
    params: {
      base: color("Base color", "#2563eb"),
      roughness: range("Roughness", {
        min: 0,
        max: 1,
        step: 0.01,
        initial: 0.35,
        hint: "0 is a mirror, 1 is chalk.",
      }),
      metalness: range("Metalness", {
        min: 0,
        max: 1,
        step: 0.01,
        initial: 0.9,
        hint: "Metal tints its reflections. Plastic leaves them as they are.",
      }),
      shape: choice("Shape", ["Sphere", "Knot", "Cube"], "Sphere", { view: true }),
    },
    presets: {
      Chrome: { base: "#d7dce3", roughness: 0.04, metalness: 1 },
      "Brushed gold": { base: "#d9a441", roughness: 0.55, metalness: 1 },
      "Toy plastic": { base: "#dc2626", roughness: 0.12, metalness: 0 },
      "Matte clay": { base: "#c2714f", roughness: 0.95, metalness: 0 },
    },
    prompt: (v, t) =>
      live`Use a PBR material: base color ${t.base}, roughness ${t.roughness}, metalness ${t.metalness}, lit by an HDRI environment map. It should read as ${describeMaterial(v.roughness, v.metalness)}.`,
  }),

  "normal-mapping": sandbox({
    params: {
      pattern: choice("Relief", ["Bricks", "Dimples", "Weave"], "Bricks"),
      strength: range("Strength", { min: 0, max: 2, step: 0.1, initial: 1 }),
      light: range("Light angle", {
        min: 0,
        max: 360,
        step: 15,
        initial: 45,
        unit: "°",
        hint: "Which side the light comes from. It stays low, because relief shows best that way.",
      }),
      repeat: range("Tiles", { min: 1, max: 6, step: 1, initial: 3 }),
      map: toggle("Show the map itself", false, { view: true }),
    },
    presets: {
      "Brick wall": { pattern: "Bricks", strength: 1, light: 45, repeat: 3 },
      "Golf ball": { pattern: "Dimples", strength: 1.4, repeat: 6 },
      Overdone: { strength: 2 },
      Flat: { strength: 0 },
    },
    prompt: (v, t) => {
      const relief = { Bricks: "bricks", Dimples: "round dimples", Weave: "woven bands" }[v.pattern];
      const tiles = v.repeat === 1 ? live`${"used once without repeating"}` : live`tiled ${t.repeat} times`;
      if (v.strength === 0)
        return live`Add a tangent-space normal map of ${relief}, ${tiles}, but keep its strength at ${t.strength}, ${"so no relief shows"}. Light it from ${lightFrom(v.light)} (${t.light}): the mesh should look ${"completely smooth"}.`;
      const effect =
        v.strength >= 1.6
          ? live`${"so the relief looks deep and exaggerated"}`
          : live`${"so the relief catches the light"}`;
      return live`Add a tangent-space normal map of ${relief}, ${tiles}, at strength ${t.strength}, lit from ${lightFrom(v.light)} (${t.light}), ${effect}. Keep the mesh itself smooth: the detail comes from lighting only.`;
    },
  }),

  "fbm-terrain": sandbox({
    params: {
      octaves: range("Octaves", {
        min: 1,
        max: 6,
        step: 1,
        initial: 6,
        hint: "Layers of noise. Each adds finer, smaller bumps.",
      }),
      scale: range("Frequency", {
        min: 0.008,
        max: 0.06,
        step: 0.001,
        initial: 0.02,
        hint: "Higher packs more hills into the same space.",
      }),
      height: range("Height", { min: 4, max: 48, step: 1, initial: 30 }),
      biome: toggle("Biome colors", true),
      wire: toggle("Wireframe", false, { view: true }),
    },
    presets: {
      "Rolling hills": { octaves: 2, scale: 0.04, height: 16, biome: true },
      "Sharp peaks": { octaves: 6, scale: 0.04, height: 46, biome: true },
      "Height map": { octaves: 6, scale: 0.02, height: 30, biome: false },
    },
    prompt: (v, t) =>
      live`Write a GLSL fBm terrain shader: ${v.octaves === 1 ? "1 octave" : `${t.octaves} octaves`} of 2D value noise with Hermite smoothing f*f*(3.0-2.0*f) at frequency ${t.scale}, displace vertices by the height times ${t.height}, compute normals from finite differences of the height field, and color by ${v.biome ? "six biome bands from deep water to snow, after spreading the 0 to 1 height with smoothstep(0.2, 0.8, h) so every band shows" : "height in plain grayscale, from black at 0 to white at 1"}.`,
  }),

  "ambient-occlusion": sandbox({
    params: {
      strength: range("Strength", {
        min: 0,
        max: 100,
        step: 5,
        initial: 80,
        unit: "%",
        hint: "How dark a fully blocked spot gets.",
      }),
      reach: range("Reach", {
        min: 0.2,
        max: 2,
        step: 0.1,
        initial: 1,
        hint: "How near a surface must be to count.",
      }),
      rays: range("Rays per point", {
        min: 4,
        max: 48,
        step: 4,
        initial: 24,
        hint: "Few rays are fast and blotchy.",
      }),
      sun: toggle("Direct sun", false, { hint: "Occlusion never darkens direct light." }),
      only: toggle("Show the occlusion alone", false, { view: true }),
    },
    presets: {
      Subtle: { strength: 50, reach: 0.6, rays: 24, sun: false },
      Grounded: { strength: 80, reach: 1, rays: 24, sun: false },
      "Dirty halos": { strength: 100, reach: 2, rays: 24, sun: false },
      Blotchy: { strength: 80, reach: 1, rays: 4, sun: false },
    },
    prompt: (v, t) =>
      live`${v.strength === 0 ? live`Keep ambient occlusion at ${t.strength} for now, so creases and contact points are not darkened. For when it is turned up, count` : live`Add ambient occlusion: darken creases and contact points by up to ${t.strength}, counting`} surfaces within ${t.reach} units, with ${t.rays} rays per point${v.rays <= 8 ? live` for a ${"fast, blotchy result"}` : live`, averaged with neighboring points ${v.rays < 24 ? "to balance speed against smoothness" : "so it stays smooth"}`}. Apply it to the ambient light only.${v.sun ? live` Add a ${"direct sun"} that casts shadows, and leave its light and its own shadows untouched.` : ""}`,
  }),

  "toon-cel-shading": sandbox({
    params: {
      layers: range("Light layers", {
        min: 2,
        max: 6,
        step: 1,
        initial: 3,
        hint: "How many flat shades you get, from shadow to full light.",
      }),
      rim: range("Rim threshold", {
        min: 0.3,
        max: 0.95,
        step: 0.01,
        initial: 0.7,
        hint: "Higher makes the outline glow thinner.",
      }),
      angle: range("Light angle", { min: 0, max: 360, step: 5, initial: 40, unit: "°" }),
      base: color("Base color", "#c84a32"),
      shape: choice("Shape", ["Knot", "Monkey", "Pill"], "Knot", { view: true }),
    },
    presets: {
      "Two-tone": { layers: 2, rim: 0.9, angle: 40, base: "#c84a32" },
      "Comic book": { layers: 4, rim: 0.7, angle: 60, base: "#e0a100" },
      "Neon rim": { layers: 3, rim: 0.45, angle: 200, base: "#7c3aed" },
    },
    prompt: (v, t) => {
      const [layers, brightest] = [`${v.layers}.0`, `${v.layers - 1}.0`];
      return live`Write a toon shader in GLSL: snap the diffuse term to ${t.layers} flat shades with min(floor(ndl * ${layers}), ${brightest}) / ${brightest}, add a stepped specular highlight on the lit side only, add a rim light where 1.0 - dot(V, N) passes ${t.rim}, then apply gamma correction. Use a ${t.base} base color and a light at ${t.angle}.`;
    },
  }),

  "phong-attenuation": sandbox({
    params: {
      distance: range("Light distance", { min: 2, max: 12, step: 0.1, initial: 4 }),
      constant: range("Constant", {
        min: 0.1,
        max: 2,
        step: 0.05,
        initial: 1,
        hint: "Dims the light most near the lamp. Below 1 it brightens it.",
      }),
      linear: range("Linear", {
        min: 0,
        max: 0.4,
        step: 0.01,
        initial: 0.09,
        hint: "Dims it steadily with distance.",
      }),
      quadratic: range("Quadratic", {
        min: 0,
        max: 0.2,
        step: 0.001,
        initial: 0.032,
        hint: "Barely matters up close, takes over far away.",
      }),
      shininess: range("Shininess", { min: 2, max: 128, step: 2, initial: 32 }),
      shape: choice("Shape", ["Sphere", "Monkey", "Pill"], "Sphere", { view: true }),
      orbit: toggle("Orbit the light", true, { view: true }),
    },
    presets: {
      "Short reach": { constant: 1, linear: 0.22, quadratic: 0.2 },
      "Medium reach": { constant: 1, linear: 0.09, quadratic: 0.032 },
      "Long reach": { constant: 1, linear: 0.04, quadratic: 0.008 },
      "No falloff": { constant: 1, linear: 0, quadratic: 0 },
    },
    prompt: (_, t) =>
      live`Write a Phong fragment shader: ambient + diffuse + specular, with the specular scaled by dot(N, L) too so the dark side never shines, all multiplied by attenuation 1.0 / (${t.constant} + ${t.linear} * d + ${t.quadratic} * d * d), with a shininess uniform set to ${t.shininess} and a point light position uniform ${t.distance} units away.`,
  }),

  bloom: sandbox({
    params: {
      threshold: range("Threshold", {
        min: 0,
        max: 1.5,
        step: 0.05,
        initial: 0.9,
        hint: "Anything brighter glows. 1 is white, and lamps go higher.",
      }),
      strength: range("Strength", { min: 0, max: 3, step: 0.1, initial: 1.2 }),
      radius: range("Spread", { min: 1, max: 8, step: 1, initial: 4 }),
      show: choice("Show", ["Final", "Bright parts", "Glow only"], "Final", { view: true }),
    },
    presets: {
      Subtle: { threshold: 0.9, strength: 0.6, radius: 3 },
      Neon: { threshold: 0.9, strength: 2, radius: 5 },
      Fog: { threshold: 0.2, strength: 2.5, radius: 8 },
      Off: { strength: 0 },
    },
    prompt: (v, t) => {
      const off = v.strength === 0;
      const hazy = v.strength >= 2 && v.radius >= 7;
      // The lit matte block in the demo begins to glow below 0.6, and does so plainly from 0.35 down.
      const limit = off
        ? "so nothing glows yet"
        : v.threshold >= 0.6
          ? "Only light sources and hot highlights may glow; matte surfaces stay crisp"
          : v.threshold > 0.35
            ? "Light sources glow most; at this threshold the brightest matte surfaces just begin to glow too"
            : `With a threshold that low, let lit matte surfaces glow too${hazy ? ", for a hazy, foggy look" : ""}`;
      const steps = live`Add bloom as a post-process${off ? ", but keep it off for now" : ""}: take everything brighter than ${t.threshold} (where 1.0 is white) with a soft knee, blur it with a spread of ${t.radius} on a scale of 1 to 8, and add it back at ${t.strength} times strength`;
      return off ? live`${steps}, ${limit}.` : live`${steps}. ${limit}.`;
    },
  }),

  "cubemap-skybox": sandbox({
    params: {
      fov: range("Field of view", {
        min: 30,
        max: 90,
        step: 1,
        initial: 60,
        unit: "°",
        hint: "Wider shows more of the box at once.",
      }),
      mood: choice("Sky", ["Day", "Dusk", "Night"], "Dusk"),
    },
    presets: {
      Telescope: { fov: 30, mood: "Night" },
      "Eye level": { fov: 60, mood: "Day" },
      "Wide angle": { fov: 90, mood: "Dusk" },
    },
    prompt: (v, t) =>
      live`Render a cubemap skybox: load six ${v.mood.toLowerCase()} sky face images into a samplerCube, draw a unit cube around the camera by taking the camera's position out of the view matrix, and sample the cubemap with the view direction in the fragment shader. Set the field of view to ${t.fov}.`,
  }),

  "mesh-gradient": sandbox({
    params: {
      a: color("Color 1", "#ff6b6b"),
      b: color("Color 2", "#ffd166"),
      c: color("Color 3", "#4d96ff"),
      d: color("Color 4", "#b388ff"),
      softness: range("Softness", {
        min: 0,
        max: 100,
        step: 10,
        initial: 60,
        unit: "%",
        hint: "High melts the colors together. Low keeps each in its own patch.",
      }),
      grain: toggle("Film grain", false, { hint: "Tiny grains, as in old photos. They hide stripes (banding)." }),
      points: stage("Color places", MESH_HOME, [[0.5, 0.5], ...MESH_HOME.slice(1)]),
    },
    presets: {
      Aurora: { a: "#5eead4", b: "#a7f3d0", c: "#38bdf8", d: "#c084fc", softness: 60 },
      Sunset: { a: "#ffd6a5", b: "#ffadad", c: "#ff8fab", d: "#cdb4ff", softness: 70 },
      Mint: { a: "#d8f3dc", b: "#95d5b2", c: "#bde0fe", d: "#fefae0", softness: 80 },
      Mud: { a: "#d62828", b: "#2a9d3a", c: "#1d4ed8", d: "#f77f00", softness: 80 },
    },
    prompt: (v, t) => {
      const [a, b, c, d] = v.points.map(placeName);
      const blended = v.softness < 30 ? "tightly" : v.softness < 80 ? "softly" : "very softly";
      return live`Use a mesh gradient as the background: ${t.a} at the ${a}, ${t.b} at the ${b}, ${t.c} at the ${c} and ${t.d} at the ${d}, blended ${blended} in every direction (softness ${t.softness}, where 0% keeps separate patches and 100% melts them together)${v.grain ? live`, with a ${"fine film grain"} on top` : ""}. Keep text on it at 4.5 to 1 at its weakest spot.`;
    },
  }),

  "specular-occlusion": sandbox({
    params: {
      occlusion: choice("Occlusion", ["All three", ...OCCLUSIONS], "All three", {
        hint: "Ambient counts blocking. Specular adds angle and roughness.",
      }),
      roughness: range("Roughness", {
        min: 0,
        max: 1,
        step: 0.05,
        initial: 0.1,
        hint: "0 is a mirror, 1 is a dull sheen.",
      }),
      strength: range("Strength", {
        min: 0,
        max: 100,
        step: 5,
        initial: 100,
        unit: "%",
        hint: "How much the blocking counts. 0% blocks nothing.",
      }),
      multiplier: toggle("Show the multiplier", false, { view: true }),
    },
    presets: {
      "Side by side": { occlusion: "All three", roughness: 0.1, strength: 100 },
      "Light leak": { occlusion: "Specular", roughness: 0.1, strength: 0 },
      "Plain multiply": { occlusion: "Ambient", roughness: 0.1, strength: 100 },
      "Angle-aware": { occlusion: "Specular", roughness: 0.1, strength: 100 },
      Matte: { occlusion: "All three", roughness: 0.9, strength: 100 },
    },
    prompt: (v, t) => {
      const metal = live`Render a metal model with deep grooves, at roughness ${t.roughness}, lit by an environment map.`;
      if (v.strength === 0) {
        return live`${metal} Keep specular occlusion ${"off"}, with the baked ambient occlusion at ${t.strength} strength, so the grooves reflect as much of the environment as open surfaces do.`;
      }
      const kept = (degrees: number) => {
        const facing = Math.cos((degrees * Math.PI) / 180);
        const kind = v.occlusion === "Ambient" ? "Ambient" : "Specular";
        return `${Math.round(100 * reflectionKept(kind, facing, 0.5, v.roughness, v.strength / 100))}%`;
      };
      const formula = live`saturate(pow(NdotV + ao, exp2(-16 * alpha - 1)) - 1 + ao), where alpha is the roughness squared and ao is the baked ambient occlusion at ${t.strength} strength`;
      const check = live`a spot with half of its surroundings blocked should keep ${kept(0)} of its reflection facing you and ${kept(80)} seen 80° from facing.`;
      const treatment = {
        "All three": live`Show ${"three copies side by side"}, all from the same angle: one with no occlusion, one with the reflected environment multiplied by the baked ambient occlusion, and one with it multiplied by specular occlusion, which is ${formula}. In the third copy, ${check}`,
        Ambient: live`${"Multiply"} the reflected environment by the baked ambient occlusion at ${t.strength} strength, the same at every viewing angle and roughness. So a spot with half of its surroundings blocked should keep ${kept(0)} of its reflection from any angle.`,
        Specular: live`Multiply the reflected environment by ${"specular occlusion"}: ${formula}. So ${check}`,
      }[v.occlusion];
      return live`${metal} ${treatment} Leave the highlights of direct lights as they are.`;
    },
  }),

  glassmorphism: sandbox({
    params: {
      blur: range("Backdrop blur", { min: 0, max: 28, step: 1, initial: 16, unit: "px" }),
      fill: range("White fill", {
        min: 4,
        max: 60,
        step: 1,
        initial: 18,
        unit: "%",
        hint: "More fill reads better but looks less like glass.",
      }),
      ink: choice("Text color", ["Dark", "Light"], "Dark"),
    },
    presets: {
      Frosted: { blur: 16, fill: 18, ink: "Dark" },
      "Barely there": { blur: 3, fill: 6, ink: "Dark" },
      Milky: { blur: 24, fill: 48, ink: "Dark" },
      "Light text trap": { blur: 16, fill: 18, ink: "Light" },
    },
    prompt: (v, t) =>
      live`Use glassmorphism: ${t.blur} backdrop blur, ${t.fill} white fill, 1px light border and a soft shadow over a vivid gradient. Set ${v.ink.toLowerCase()} text on it and keep its contrast at least 4.5 to 1.`,
  }),

  neumorphism: sandbox({
    params: {
      distance: range("Shadow distance", { min: 2, max: 20, step: 1, initial: 8, unit: "px" }),
      blur: range("Softness", { min: 4, max: 40, step: 2, initial: 16, unit: "px" }),
      contrast: range("Shadow strength", {
        min: 5,
        max: 40,
        step: 1,
        initial: 18,
        unit: "%",
        hint: "How much lighter and darker the two shadows are.",
      }),
      shape: choice("Shape", ["Flat", "Convex", "Concave", "Pressed"], "Flat"),
      surface: color("Surface color", "#e0e5ec"),
    },
    presets: {
      Classic: { distance: 8, blur: 16, contrast: 18, shape: "Flat", surface: "#e0e5ec" },
      Crisp: { distance: 4, blur: 8, contrast: 28 },
      Pillowy: { distance: 14, blur: 32, contrast: 14 },
      "Barely there": { contrast: 6 },
    },
    // Soft, pale colors: the style falls apart on loud ones.
    shuffle: (random) => ({
      distance: 2 + Math.round(random() * 18),
      blur: 4 + 2 * Math.round(random() * 18),
      contrast: 8 + Math.round(random() * 24),
      shape: (["Flat", "Convex", "Concave", "Pressed"] as const)[Math.floor(random() * 4)],
      surface: hslToHex(random() * 360, 15 + random() * 25, 80 + random() * 10),
    }),
    prompt: (v, t) => {
      const { light, dark } = shades(v.surface, v.contrast);
      const pair = {
        raised: live`each with a light shadow (${light}) toward the top left and a dark one (${dark}) toward the bottom right`,
        pressed: live`each ${"pressed in"} by two inner shadows, a dark one (${dark}) inside the top left and a light one (${light}) inside the bottom right`,
      }[v.shape === "Pressed" ? "pressed" : "raised"];
      const faces = {
        Flat: "flat faces",
        Convex: "convex faces (a faint gradient, lighter at the top left)",
        Concave: "concave faces (a faint gradient, darker at the top left)",
        Pressed: "flat faces",
      }[v.shape];
      return live`Use neumorphism (soft UI): shapes in the surface color ${t.surface}, ${pair}, ${t.distance} away and ${t.blur} soft, at ${t.contrast} strength (points of HSL lightness from the surface, up to white or black), with ${faces}. On small parts like switches, use a shorter distance and less blur. Keep text and icons at 4.5 to 1, and give every control a visible label or icon, because the edges alone are too faint.`;
    },
  }),

  skeuomorphism: sandbox({
    params: {
      material: choice("Material", ["Plastic", "Metal", "Wood"], "Plastic"),
      realism: range("Realism", {
        min: 0,
        max: 100,
        step: 5,
        initial: 100,
        unit: "%",
        hint: "How strong the sloped edge (bevel), shine and shadow are.",
      }),
      travel: range("Press travel", {
        min: 0,
        max: 6,
        step: 1,
        initial: 2,
        unit: "px",
        hint: "How far a button sinks when you press it.",
      }),
      light: range("Light angle", { min: 0, max: 315, step: 45, initial: 90, unit: "°" }),
    },
    presets: {
      "Hi-fi amp": { material: "Metal", realism: 100, travel: 2, light: 90 },
      "Toy radio": { material: "Plastic", realism: 80, travel: 5, light: 135 },
      "Old synth": { material: "Wood", realism: 100, travel: 3, light: 90 },
      Flat: { realism: 0, travel: 0 },
    },
    prompt: (v, t) => {
      const press = v.travel > 0 ? live`a physical pressed state that sinks ${t.travel}` : live`${"no movement"} on press`;
      return v.realism === 0
        ? live`Style the controls ${"flat, with nothing skeuomorphic"}: one solid color, ${"no bevel, shine or shadow"}, and ${press}.`
        : live`Style the controls as skeuomorphic ${v.material.toLowerCase()} at ${t.realism} realism: beveled gradient, inner highlight and soft drop shadow lit from ${lightFrom(v.light)}, and ${press}.`;
    },
  }),

  "neo-brutalism": sandbox({
    params: {
      border: range("Outline", { min: 1, max: 6, step: 1, initial: 3, unit: "px" }),
      offset: range("Shadow offset", {
        min: 0,
        max: 12,
        step: 1,
        initial: 6,
        unit: "px",
        hint: "Always hard: no blur at all.",
      }),
      radius: range("Corners", { min: 0, max: 20, step: 2, initial: 8, unit: "px" }),
      palette: choice("Colors", ["Lemon", "Gum", "Mint", "Paper"], "Lemon"),
      tilt: toggle("Tilted sticker", true),
    },
    presets: {
      Classic: { border: 3, offset: 6, radius: 8, palette: "Lemon", tilt: true },
      Loud: { border: 5, offset: 10, palette: "Gum" },
      Tamed: { border: 2, offset: 3, radius: 14, palette: "Paper", tilt: false },
      Sharp: { radius: 0 },
    },
    prompt: (v, t) => {
      const shadows =
        v.offset > 0
          ? live`hard ${t.offset} shadows to the lower right with no blur`
          : live`${"no shadows at all"}`;
      const corners = v.radius > 0 ? live`${t.radius}` : live`${"square"}`;
      const sticker = v.tilt ? live`, with ${"one sticker tilted a few degrees"}` : "";
      const press =
        v.offset > 0
          ? live`A pressed button moves into its shadow.`
          : live`A pressed button ${"stays put, with no shadow to move into"}.`;
      return live`Use neo-brutalism: ${t.border} black outlines, flat ${fillNames(v.palette)} fills, ${shadows}, ${corners} corners, and bold plain type${sticker}. ${press}`;
    },
  }),

  isometric: sandbox({
    params: {
      view: choice("Projection", ["Isometric", "Perspective"], "Isometric"),
      height: range("Floor height", { min: 0.5, max: 2, step: 0.1, initial: 1, unit: "x" }),
      base: color("Block color", "#3b82f6"),
      floors: stage<number[]>(
        "Floors",
        [0, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3],
        [4, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3],
      ),
    },
    presets: {
      City: { view: "Isometric", floors: [0, 2, 0, 2, 3, 1, 3, 1, 2, 0, 2, 0, 1, 3, 1, 3] },
      Stairs: { view: "Isometric", floors: [3, 3, 3, 3, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0] },
      Courtyard: { view: "Isometric", floors: [3, 3, 3, 3, 3, 0, 0, 3, 3, 0, 0, 3, 3, 1, 1, 3] },
    },
    prompt: (v, t) => {
      const rows = [0, 4, 8, 12].map((from) => v.floors.slice(from, from + 4).map((n) => n + 1).join(" "));
      const scene = live`a 4 by 4 block scene in ${t.base} with these floors, row by row: ${rows.join(", ")}. Make each floor ${t.height} the usual height`;
      return v.view === "Isometric"
        ? live`Illustrate ${scene}. Use ${"isometric projection: 30 degree axes, no perspective"}, flat colors with three tones per cube and a soft ground shadow.`
        : live`Illustrate ${scene}. Use ${"perspective, not isometric, so nearer blocks look larger"}, flat colors with three tones per cube and a soft ground shadow.`;
    },
  }),

  "pixel-art": sandbox({
    params: {
      size: range("Grid width", { min: 16, max: 96, step: 8, initial: 48, unit: "px", hint: "How many pixels wide." }),
      colors: choice("Palette", ["4 greens", "8 sunset", "16 arcade"], "8 sunset"),
      outline: toggle("Dark outline", true, { hint: "A one-pixel line around the main shapes." }),
      dither: toggle("Dither the gradients", false, { hint: "Fakes extra shades with a pattern." }),
      smooth: toggle("Blurry scaling", false, {
        view: true,
        hint: "The classic mistake: the same pixels, scaled with smoothing.",
      }),
      grid: toggle("Show the grid", false, { view: true }),
    },
    presets: {
      Handheld: { size: 32, colors: "4 greens", outline: true, dither: true },
      Console: { size: 64, colors: "16 arcade", outline: true, dither: false },
      Icon: { size: 16, colors: "8 sunset", outline: true, dither: false },
    },
    prompt: (v) => {
      const palette = { "4 greens": "4 shades of green", "8 sunset": "8 sunset colors", "16 arcade": "16 arcade colors" };
      const shading = v.dither ? "gradients dithered in a checker pattern" : "flat areas of color";
      const style = v.outline
        ? live`with ${"a one-pixel dark outline around each main shape"} and ${shading}`
        : live`with ${shading} and ${"no outlines"}`;
      return live`Draw it as pixel art on a grid ${String(v.size)} pixels wide, in a fixed palette of ${palette[v.colors]}, ${style}. No anti-aliasing and no blur. Scale it up by whole numbers with hard edges (nearest neighbor).`;
    },
  }),

  "low-poly": sandbox({
    params: {
      detail: range("Detail", {
        min: 0,
        max: 3,
        step: 1,
        initial: 1,
        hint: "Splits every triangle into smaller ones.",
      }),
      rough: range("Irregularity", {
        min: 0,
        max: 40,
        step: 1,
        initial: 12,
        unit: "%",
        hint: "Pushes the corners in and out at random.",
      }),
      base: color("Base color", "#3b82f6"),
      flat: toggle("Flat shading", true, { hint: "One color per triangle. Off blends the edges away." }),
    },
    presets: {
      Gem: { detail: 0, rough: 0, base: "#0ea5e9", flat: true },
      Boulder: { detail: 1, rough: 30, base: "#8b8378", flat: true },
      Planet: { detail: 3, rough: 8, base: "#16a34a", flat: true },
      "Not low poly": { detail: 3, rough: 0, base: "#3b82f6", flat: false },
    },
    prompt: (v, t) =>
      live`Render in a low poly style: about ${String(triangleCount(v.detail))} ${v.flat ? "flat shaded" : "smooth shaded"} triangles per shape, ${v.rough === 0 ? "regular corners" : `corners pushed around by ${t.rough}`}, a limited gradient palette built from ${t.base} and no textures.`,
  }),

  voxel: sandbox({
    params: {
      size: range("Grid", {
        min: 8,
        max: 32,
        step: 4,
        initial: 16,
        unit: " cells",
        hint: "Cells along each side of the grid.",
      }),
      gap: range("Gap", {
        min: 0,
        max: 20,
        step: 5,
        initial: 5,
        unit: "%",
        hint: "Space between the cubes, which shows what it is made of.",
      }),
      ao: toggle("Darken the creases", true, { hint: "Cubes in inner corners get a little darker." }),
      ghost: toggle("Show the smooth shape", false, { view: true, hint: "The smooth model that the cubes copy." }),
    },
    presets: {
      Chunky: { size: 8, gap: 5 },
      Toy: { size: 16, gap: 5 },
      Fine: { size: 32, gap: 0 },
    },
    prompt: (v, t) =>
      live`Build the model from voxels: cubes on a grid of ${`${v.size} by ${v.size} by ${v.size}`} cells, each in one flat color from a small palette, with ${v.gap === 0 ? "no gap" : live`a gap of ${t.gap} of a cell`} between the cubes and ${v.ao ? "creases darkened a little" : "no darkening in the creases"}. Keep every edge on the grid: no smoothing, no bevels, no turned cubes.`,
  }),

  "spring-physics": sandbox({
    params: {
      stiffness: range("Stiffness", {
        min: 20,
        max: 400,
        step: 5,
        initial: 180,
        hint: "How hard it pulls toward the target.",
      }),
      damping: range("Damping", {
        min: 2,
        max: 60,
        step: 1,
        initial: 14,
        hint: "Friction. Low keeps bouncing, high just glides.",
      }),
      mass: range("Mass", {
        min: 0.5,
        max: 4,
        step: 0.1,
        initial: 1,
        hint: "Heavier starts slower and swings longer.",
      }),
    },
    presets: {
      Snappy: { stiffness: 400, damping: 30, mass: 1 },
      Wobbly: { stiffness: 180, damping: 6, mass: 1 },
      "No bounce": { stiffness: 220, damping: 30, mass: 1 },
      Heavy: { stiffness: 120, damping: 14, mass: 3 },
    },
    prompt: (v, t) => {
      const feel = springFeel(v);
      return live`Animate with a spring: stiffness ${t.stiffness}, damping ${t.damping}, mass ${t.mass}. Expect ${feel.overshoot > 0 ? `about ${feel.overshoot}% overshoot` : "no overshoot"} and a settle time near ${`${feel.settle.toFixed(2)}s`}. Allow interruption and carry velocity over.`;
    },
  }),

  stagger: sandbox({
    params: {
      delay: range("Delay between items", { min: 0, max: 200, step: 10, initial: 60, unit: "ms" }),
      duration: range("Each item takes", { min: 100, max: 800, step: 50, initial: 300, unit: "ms" }),
      count: range("Number of items", { min: 3, max: 12, step: 1, initial: 6 }),
      from: choice("Starts from", ["First", "Last", "Center", "Edges"], "First"),
      layout: choice("Layout", ["List", "Grid"], "List"),
    },
    presets: {
      "Snappy list": { delay: 40, duration: 250, count: 5, from: "First", layout: "List" },
      Ripple: { delay: 50, duration: 300, count: 12, from: "Center", layout: "Grid" },
      "Too slow": { delay: 200, duration: 600, count: 12, from: "First", layout: "List" },
    },
    prompt: (v, t) => {
      const length = staggerTotal(v.delay, v.duration, staggerSteps(v.count, v.from, v.layout));
      const group = live`the ${t.count} items in a ${v.layout === "List" ? "list" : `${columns(v.count)}-column grid`}`;
      const time = live`The whole entrance takes ${`${length}ms`}`;
      if (v.delay === 0) {
        return live`Bring in ${group} with ${"no stagger"}: they all fade and rise together over ${t.duration} with a strong ease-out. ${time}; show everything at once for people who ask for reduced motion.`;
      }
      const order =
        v.layout === "List"
          ? {
              First: live`${t.delay} after the one before, from the ${"first"} item on`,
              Last: live`${t.delay} after the one before, from the ${"last"} item back`,
              Center: live`${t.delay} later for each step out from the ${"middle"} of the list`,
              Edges: live`${t.delay} later for each step in from ${"both ends"} of the list`,
            }
          : {
              First: live`${t.delay} later for every row or column it sits from the ${"first, top-left"} tile`,
              Last: live`${t.delay} later for every row or column it sits from the ${"last"} tile`,
              Center: live`${t.delay} later for every row or column it sits farther out from the ${"middle"}, so the entrance ripples outward`,
              Edges: live`${t.delay} later for every row or column it sits in from the ${"corners"}, so the entrance closes in on the middle`,
            };
      const end =
        length > 1000
          ? live`, ${"longer than the second people will gladly wait"}. Show everything at once for people who ask for reduced motion.`
          : live`; keep it ${length < 1000 ? "under" : "within"} a second, and show everything at once for people who ask for reduced motion.`;
      return live`Stagger the entrance of ${group}: each fades and rises over ${t.duration} with a strong ease-out, and starts ${order[v.from]}. ${time}${end}`;
    },
  }),

  "easing-curve": sandbox({
    params: {
      x1: range("Start x", { min: 0, max: 1, step: 0.01, initial: 0 }),
      y1: range("Start y", { min: -0.5, max: 1.6, step: 0.01, initial: 0 }),
      x2: range("End x", { min: 0, max: 1, step: 0.01, initial: 0.58 }),
      y2: range("End y", { min: -0.5, max: 1.6, step: 0.01, initial: 1 }),
      duration: range("Duration", { min: 100, max: 1200, step: 20, initial: 200, unit: "ms" }),
      slow: toggle("Slow motion", true, { view: true, hint: "Plays it 5 times slower so you can see the shape." }),
    },
    presets: {
      Linear: { x1: 0, y1: 0, x2: 1, y2: 1 },
      "Ease in": { x1: 0.42, y1: 0, x2: 1, y2: 1 },
      "Ease out": { x1: 0, y1: 0, x2: 0.58, y2: 1 },
      "Ease in out": { x1: 0.42, y1: 0, x2: 0.58, y2: 1 },
      Overshoot: { x1: 0.34, y1: 1.56, x2: 0.64, y2: 1 },
    },
    prompt: (v, t) =>
      live`Use ${describeEasing([v.x1, v.y1, v.x2, v.y2]).name} easing curve, cubic-bezier(${t.x1}, ${t.y1}, ${t.x2}, ${t.y2}), over ${t.duration}. Use the same curve everywhere this movement appears, and skip it when the user asks for reduced motion.`,
  }),

  "squash-and-stretch": sandbox({
    params: {
      amount: range("Amount", {
        min: 0,
        max: 60,
        step: 5,
        initial: 30,
        unit: "%",
        hint: "How far the ball stretches at top speed and squashes on impact.",
      }),
      volume: toggle("Keep the volume", true, {
        hint: "Shorter also means wider. Off is the common mistake: the ball seems to gain and lose mass.",
      }),
      tempo: range("Tempo", { min: 0.5, max: 2, step: 0.25, initial: 1, unit: "x" }),
    },
    presets: {
      "Rubber ball": { amount: 30, volume: true },
      "Water balloon": { amount: 55, volume: true },
      "Bowling ball": { amount: 0, volume: true },
      "Wrong: no volume": { amount: 30, volume: false },
    },
    prompt: (v, t) => {
      const time = `${bounceSeconds(v.tempo)} s`;
      if (v.amount === 0) {
        return live`Bounce the ball with ${"no squash and stretch"}: it stays a perfect circle all the way, like a bowling ball. One bounce takes ${time}.`;
      }
      const shape = v.volume
        ? live`${"Keep its volume"}: when it gets shorter it gets wider by the same factor.`
        : live`${"Change only its height"} and leave its width fixed, so it seems to gain and lose mass.`;
      return live`Add squash and stretch to the bounce: stretch the ball by up to ${t.amount} along its path at top speed, and squash it by ${t.amount} on impact. Keep its bottom edge on the floor while it squashes. ${shape} Return to a perfect circle at the top of each arc. One bounce takes ${time}.`;
    },
  }),
} satisfies Record<SpecimenId, Sandbox>;

export type SandboxId = keyof typeof sandboxes;

// The ball starts with 20 sides, and each one splits into (detail + 1) squared.
export function triangleCount(detail: number): number {
  return 20 * (detail + 1) ** 2;
}
