import { sandboxes } from "@/data/sandboxes";
import { sources } from "@/data/sources";
import { initialValues, promptText, renderPrompt, type Sandbox } from "@/lib/params";
import type { TermEntry } from "@/types/fieldguide";

export const specimenOrder = [
  "wireframe",
  "visual-hierarchy",
  "bento-grid",
  "nine-patch",
  "rice-the-design",
  "type-scale",
  "skeleton-screen",
  "empty-state",
  "affordance",
  "coyote-time",
  "spatial-flow",
  "sandbox",
  "input-buffering",
  "optimistic-ui",
  "progressive-disclosure",
  "hitstop",
  "information-scent",
  "graceful-degradation",
  "perceived-latency",
  "shader",
  "fresnel-shader",
  "dithering",
  "pbr-material",
  "normal-mapping",
  "ambient-occlusion",
  "specular-occlusion",
  "bloom",
  "fbm-terrain",
  "toon-cel-shading",
  "phong-attenuation",
  "cubemap-skybox",
  "glassmorphism",
  "skeuomorphism",
  "neumorphism",
  "neo-brutalism",
  "mesh-gradient",
  "isometric",
  "low-poly",
  "voxel",
  "pixel-art",
  "halftone",
  "spring-physics",
  "easing-curve",
  "stagger",
  "squash-and-stretch",
  "parallax",
  "impact-frame",
] as const;

export type SpecimenId = (typeof specimenOrder)[number];

// The full prompt is missing here, because the term's sandbox settings write it.
type TermSource = Omit<TermEntry, "prompt" | "sources"> & {
  prompt: Omit<TermEntry["prompt"], "fullPrompt">;
};

const terms: Record<SpecimenId, TermSource> = {
  wireframe: {
    id: "wireframe",
    name: "Wireframe",
    aliases: ["page schematic", "screen blueprint"],
    category: "ui",
    tags: [
      "layout", "fidelity", "planning", "lo-fi mockup", "layout sketch", "rough sketch", "gray boxes",
      "content blocks",
    ],
    meaning:
      "A rough sketch of a screen that shows what goes where, before anyone picks colors or fonts. It can be plain boxes (lo-fi, short for low fidelity) or gray with real labels. Add the final colors and fonts, and it is a mockup.",
    useWhen: ["Agreeing on the layout before anyone picks colors or fonts", "Testing a flow, such as the steps of a sign-up, before it is built"],
    avoidWhen: [
      "You need to judge colors, fonts or motion",
      "The structure is already settled",
    ],
    related: ["visual-hierarchy", "skeleton-screen", "bento-grid", "affordance"],
    prompt: {
      phrase: "wireframe",
      pairsWith: ["visual-hierarchy", "bento-grid"],
    },
    demo: { renderer: "css-svg", module: "wireframe" },
    status: "reviewed",
  },
  "visual-hierarchy": {
    id: "visual-hierarchy",
    name: "Visual Hierarchy",
    aliases: ["hierarchy"],
    category: "ui",
    tags: [
      "type", "contrast", "layout", "squint test", "what stands out", "importance", "draws attention",
      "too loud", "cluttered", "confusing",
    ],
    meaning:
      "The order in which the eye reads a screen: what you see first, what comes next, what can wait. It is set by size, weight (how bold the letters are), contrast, color and spacing.",
    useWhen: ["Any screen with competing elements"],
    avoidWhen: ["The choices are equal, like the answers in a quiz: none should stand out"],
    related: ["wireframe", "type-scale", "affordance", "bento-grid"],
    prompt: {
      phrase: "strengthen the visual hierarchy",
      pairsWith: ["wireframe", "affordance"],
    },
    demo: { renderer: "css-svg", module: "hierarchy" },
    status: "reviewed",
  },
  "type-scale": {
    id: "type-scale",
    name: "Type Scale",
    aliases: ["typographic scale"],
    category: "ui",
    tags: ["type", "system", "consistency", "modular scale", "font size scale", "text sizes", "how big headings are"],
    meaning:
      "A short list of font sizes for a whole design, so that every heading and label looks related. In a modular scale you start at the size of normal text, the base, and multiply by the same number, the ratio, for each step up.",
    useWhen: [
      "Starting a new product, or a design system (one shared set of styles and parts)",
      "A screen has collected too many font sizes that are almost the same",
    ],
    avoidWhen: [
      "A single poster or hero (the big first part of a page), where you set each size by eye",
      "A big ratio in a narrow column: the top steps get too large to fit",
    ],
    related: ["visual-hierarchy", "wireframe", "rice-the-design"],
    prompt: {
      phrase: "set the type on a modular scale",
      pairsWith: ["visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "typescale" },
    status: "reviewed",
  },
  "bento-grid": {
    id: "bento-grid",
    name: "Bento Grid",
    aliases: ["bento"],
    category: "ui",
    tags: ["layout", "dashboard", "tiles", "modular tiles", "boxes of different sizes", "cards", "lunch box"],
    meaning:
      "A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box.",
    useWhen: ["Feature overviews and dashboards"],
    avoidWhen: ["Long texts that people read from start to finish", "Dense data tables"],
    related: ["visual-hierarchy", "glassmorphism", "nine-patch"],
    prompt: {
      phrase: "bento grid",
      pairsWith: ["visual-hierarchy", "glassmorphism"],
    },
    demo: { renderer: "css-svg", module: "bento" },
    status: "reviewed",
  },
  "skeleton-screen": {
    id: "skeleton-screen",
    name: "Skeleton Screen",
    aliases: ["skeleton loader"],
    category: "ui",
    tags: [
      "loading", "layout", "perceived speed", "shimmer", "content placeholder", "gray boxes while loading",
      "grey placeholders", "fake content",
    ],
    meaning:
      "Gray shapes in the layout of the content, shown while it loads. The page keeps its shape, so nothing jumps when the real content arrives.",
    useWhen: [
      "Content takes longer than a moment, and you know its layout",
      "Lists, cards and feeds that fill in piece by piece",
    ],
    avoidWhen: [
      "The wait is under a second: show nothing",
      "You cannot predict the layout, or the wait is for a task such as an upload: use a spinner or a progress bar",
    ],
    related: ["wireframe", "empty-state", "optimistic-ui", "visual-hierarchy"],
    prompt: {
      phrase: "show a skeleton screen while it loads",
      pairsWith: ["wireframe", "visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "skeleton" },
    status: "reviewed",
  },
  "nine-patch": {
    id: "nine-patch",
    name: "Nine-patch",
    aliases: ["9-slice", "nine slice"],
    category: "ui",
    tags: [
      "resize", "panel", "corners", "border image", "squished corners", "distorted border", "text box",
      "dialog window",
    ],
    meaning:
      "A picture for a button, a panel or a chat bubble that can grow to any size without stretching its corners. It is cut into nine parts: the four corners keep their size and shape, and only the edges and the middle stretch.",
    useWhen: ["Resizable panels, chat bubbles, buttons"],
    avoidWhen: ["Detailed textures that must not stretch"],
    related: ["bento-grid", "skeuomorphism", "rice-the-design"],
    prompt: {
      phrase: "nine-patch panel",
      modelHints: ["On a website ask for border-image-slice, in a game for a 9-slice sprite (games call their pictures sprites)"],
      pairsWith: ["bento-grid", "skeuomorphism"],
    },
    demo: { renderer: "css-svg", module: "ninepatch" },
    status: "reviewed",
  },
  "rice-the-design": {
    id: "rice-the-design",
    name: "Rice the Design",
    aliases: ["ricing"],
    category: "ui",
    tags: [
      "theme", "terminal", "tokens", "theme tokens", "custom palette", "customize", "desktop look", "glyphs",
      "show off",
    ],
    meaning:
      "Restyle a plain tool until it feels like your own: its colors, borders, symbols, even the line that shows its status. Often it is a terminal, the window where you type commands. Linux users call this ricing.",
    useWhen: ["Developer tools that should have personality"],
    avoidWhen: [
      "The text gets hard to read, or the look falls apart in other people's terminals",
      "The word could offend: it goes back to an insult for Japanese cars, so say custom theme instead",
    ],
    related: ["visual-hierarchy", "nine-patch", "skeuomorphism"],
    prompt: {
      phrase: "rice the terminal UI",
      pairsWith: ["visual-hierarchy", "nine-patch"],
    },
    demo: { renderer: "css-svg", module: "rice" },
    status: "reviewed",
  },
  "empty-state": {
    id: "empty-state",
    name: "Empty State",
    aliases: ["blank slate", "zero state"],
    category: "ui",
    tags: [
      "content", "onboarding", "feedback", "no-data state", "nothing here yet", "no results", "blank screen",
      "first use",
    ],
    meaning:
      "What a screen shows when it has nothing to list. A good one says why it is empty, what will appear here, and the next step, if there is one.",
    useWhen: [
      "First use, before the person has made anything",
      "A search or filter finds nothing, or a list has been cleared",
    ],
    avoidWhen: [
      "The data is still loading: show a skeleton screen, not “No items”",
      "Something failed: that is an error message with a way out, not an empty state",
    ],
    related: ["skeleton-screen", "affordance", "visual-hierarchy"],
    prompt: {
      phrase: "design the empty state",
      pairsWith: ["affordance", "visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "emptystate" },
    status: "reviewed",
  },
  affordance: {
    id: "affordance",
    name: "Affordance",
    aliases: ["action possibility"],
    category: "ux-flow",
    tags: ["interaction", "buttons", "cues", "pressable", "clickable", "draggable", "looks like a button"],
    meaning:
      "What you can really do with a thing, such as click it, drag it or edit it. The cues that show it, like a shadow, a border or a cursor that turns into a hand, are called signifiers. Without them the action still works, but people may miss it.",
    useWhen: ["Main buttons, handles you can drag, on/off switches (toggles)"],
    avoidWhen: ["Decorating static items so they look clickable"],
    related: ["visual-hierarchy", "progressive-disclosure", "skeuomorphism", "coyote-time"],
    prompt: {
      phrase: "affordances with clear signifiers",
      pairsWith: ["visual-hierarchy", "skeuomorphism"],
    },
    demo: { renderer: "css-svg", module: "affordance" },
    status: "reviewed",
  },
  "progressive-disclosure": {
    id: "progressive-disclosure",
    name: "Progressive Disclosure",
    aliases: [],
    category: "ux-flow",
    tags: [
      "complexity", "forms", "focus", "staged disclosure", "show more", "advanced options", "hidden options",
      "too many settings", "overwhelming", "unlocks slowly",
    ],
    meaning:
      "Show the few options most people need first, and keep the rest one step away. The screen stays simple without taking any power away.",
    useWhen: [
      "A form or settings screen has many options, but most people change only a few",
      "New and expert users share one screen",
    ],
    avoidWhen: [
      "People need most of the options most of the time: hiding them only adds clicks",
      "The hidden part holds something required, risky or costly that people must see before they commit",
    ],
    related: ["affordance", "visual-hierarchy", "wireframe", "spatial-flow"],
    prompt: {
      phrase: "use progressive disclosure",
      pairsWith: ["visual-hierarchy", "affordance"],
    },
    demo: { renderer: "css-svg", module: "disclosure" },
    status: "reviewed",
  },
  "coyote-time": {
    id: "coyote-time",
    name: "Coyote Time",
    aliases: ["grace period"],
    category: "ux-flow",
    tags: [
      "timing", "games", "forgiveness", "input forgiveness", "late jump", "platformer", "cliff",
      "falling off the edge", "feels unfair",
    ],
    meaning:
      "In a game you run off a ledge, press jump a moment too late, and still jump. That short extra time is named for the cartoon coyote who hangs in the air before he falls. Input buffering is the other side: it remembers a press that comes too early.",
    useWhen: ["Jumps in a game, menus that open on hover, drag and drop"],
    avoidWhen: ["Security checks or anything unsafe when late"],
    related: ["input-buffering", "affordance", "spatial-flow", "spring-physics"],
    prompt: {
      phrase: "coyote time",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "canvas-2d", module: "coyote" },
    status: "reviewed",
  },
  "input-buffering": {
    id: "input-buffering",
    name: "Input Buffering",
    aliases: ["input queue"],
    category: "ux-flow",
    tags: [
      "game feel", "timing", "forgiveness", "jump buffering", "buffer window", "early jump",
      "remembered press", "ignored button", "before landing",
    ],
    meaning:
      "A press that comes a moment too early still counts. The game remembers it for a short time and acts on it as soon as it can, such as a jump pressed just before landing.",
    useWhen: [
      "An action is only possible at an exact moment, such as landing or the end of an attack",
      "Players say the controls eat their presses",
    ],
    avoidWhen: [
      "The window is so long that an old press fires as a surprise",
      "A remembered press could do harm, such as paying or deleting twice",
    ],
    related: ["coyote-time", "affordance", "spring-physics"],
    prompt: {
      phrase: "add input buffering",
      pairsWith: ["coyote-time"],
    },
    demo: { renderer: "canvas-2d", module: "inputbuffer" },
    status: "reviewed",
  },
  hitstop: {
    id: "hitstop",
    name: "Hitstop",
    aliases: ["hitlag", "hit pause", "hit freeze"],
    category: "ux-flow",
    tags: [
      "game feel", "games", "freeze frame", "impact freeze", "blockstop", "hitstun", "slow motion", "punch",
      "sword", "hits feel weak", "heavy hit", "weight",
    ],
    meaning:
      "In a game, the action stops for a tiny moment when something is hit, then goes on. That short stop makes the hit feel heavy.",
    useWhen: [
      "A hit should feel heavy: a punch, a sword, a crash, a hard landing",
      "Players cannot tell whether they hit, or small and big hits feel the same",
    ],
    avoidWhen: [
      "There are many hits every second, or one swing hits a whole crowd: the game would stutter",
      "Several people play at once: whoever stands still is easy to hit",
    ],
    related: ["impact-frame", "squash-and-stretch", "input-buffering", "coyote-time"],
    prompt: {
      phrase: "add hitstop to the hits",
      pairsWith: ["impact-frame", "input-buffering"],
    },
    demo: { renderer: "css-svg", module: "hitstop" },
    illustration: "hitstop-drawing",
    status: "reviewed",
  },
  "information-scent": {
    id: "information-scent",
    name: "Information Scent",
    aliases: ["scent of information"],
    category: "ux-flow",
    tags: [
      "scent trail", "trigger words", "link text", "information foraging", "clickbait", "menu names", "labels",
      "navigation", "wrong link", "cannot find", "learn more", "findability",
    ],
    meaning:
      "How strongly a link or a sign hints that the thing you want is behind it. People tend to follow the strongest hint, a bit like a dog follows a smell to food.",
    useWhen: [
      "You name links, buttons or menu items, or several links all say “Learn more”",
      "People keep going back, or give up and use the search",
    ],
    avoidWhen: [
      "The page behind the link does not keep the promise: fix that page first",
      "You have not decided yet who the link is for, and what that person came to do",
    ],
    related: ["visual-hierarchy", "progressive-disclosure", "wireframe"],
    prompt: {
      phrase: "give the links a strong information scent",
      pairsWith: ["visual-hierarchy", "progressive-disclosure"],
    },
    demo: { renderer: "css-svg", module: "scent" },
    illustration: "scent-drawing",
    status: "reviewed",
  },
  "graceful-degradation": {
    id: "graceful-degradation",
    name: "Graceful Degradation",
    aliases: ["fail soft"],
    category: "ux-flow",
    tags: [
      "fallback", "plan b", "fault tolerance", "failover", "degraded mode", "fail safe", "progressive enhancement",
      "error handling", "something broke", "outage", "offline", "still works",
    ],
    meaning:
      "When one part breaks, the rest carries on in a simpler way instead of stopping. You lose the extras, but you can still do the main thing you came for.",
    useWhen: [
      "The broken part is an extra: a shop can lose its “You may also like” list and still sell",
      "Stopping would leave people stuck, or they come with old phones and a weak signal",
    ],
    avoidWhen: [
      "Carrying on could hurt someone, or people could believe something wrong, like an old price",
      "It has to happen fully or not at all, like a payment",
    ],
    related: ["empty-state", "skeleton-screen", "optimistic-ui"],
    prompt: {
      phrase: "use graceful degradation",
      pairsWith: ["empty-state", "skeleton-screen"],
    },
    demo: { renderer: "css-svg", module: "degradation" },
    illustration: "degradation-drawing",
    status: "reviewed",
  },
  "perceived-latency": {
    id: "perceived-latency",
    name: "Perceived Latency",
    aliases: ["perceived waiting time"],
    category: "ux-flow",
    tags: [
      "perceived performance", "perceived speed", "loading", "loading time", "response time", "waiting", "wait",
      "feels slow", "spinner", "progress bar", "too long",
    ],
    meaning:
      "How long a wait feels. What you see and do in the meantime can make it feel shorter or longer than it really is. Latency is another word for the wait.",
    useWhen: [
      "The wait cannot get shorter: a slow connection, a big file, a computer far away",
      "A press needs longer than a second to show its result",
    ],
    avoidWhen: [
      "You can still cut the real wait: do that first",
      "It would hide a failure: take the waiting sign away once nothing is working behind it",
    ],
    related: ["skeleton-screen", "optimistic-ui", "easing-curve"],
    prompt: {
      phrase: "lower the perceived latency",
      pairsWith: ["skeleton-screen", "optimistic-ui"],
    },
    demo: { renderer: "css-svg", module: "latency" },
    illustration: "latency-drawing",
    status: "reviewed",
  },
  "spatial-flow": {
    id: "spatial-flow",
    name: "Spatial Flow",
    aliases: ["spatial consistency"],
    category: "ux-flow",
    tags: [
      "navigation", "depth", "mobile", "spatial navigation", "depth navigation", "slides in", "going back",
      "getting lost in an app", "same direction", "page change",
    ],
    meaning:
      "Moving between screens feels like moving through one real space, so you do not lose your place. Open something, and the new screen comes to the front while the old one moves behind it. Go back, and the same move runs in reverse.",
    useWhen: ["Phone and headset apps, and any path from a list to an item and deeper (a drill-down)"],
    avoidWhen: ["Switching often between screens on the same level, like tabs"],
    related: ["spring-physics", "easing-curve", "parallax", "affordance"],
    prompt: {
      phrase: "spatial flow",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "css-svg", module: "spatial" },
    status: "reviewed",
  },
  "optimistic-ui": {
    id: "optimistic-ui",
    name: "Optimistic UI",
    aliases: ["optimistic update"],
    category: "ux-flow",
    tags: [
      "feedback", "latency", "state", "instant feedback", "like button", "feels instant",
      "before the server answers", "undo if it fails",
    ],
    meaning:
      "The interface shows the result of an action at once, before the server has answered. If the server says no, it takes the change back and says why.",
    useWhen: [
      "The action almost always works: a like, a check mark, a rename, moving an item in a list",
      "A wait of even half a second would make the app feel slow",
    ],
    avoidWhen: [
      "Failure is common or costly: payments, bookings, anything sent to other people",
      "The change cannot be cleanly taken back on screen when it fails",
    ],
    related: ["skeleton-screen", "affordance", "spatial-flow"],
    prompt: {
      phrase: "make the update optimistic",
      pairsWith: ["affordance"],
    },
    demo: { renderer: "css-svg", module: "optimistic" },
    status: "reviewed",
  },
  sandbox: {
    id: "sandbox",
    name: "Sandbox",
    aliases: ["playground"],
    category: "ux-flow",
    tags: ["preview", "safety", "undo", "test mode", "staging", "safe copy", "try without breaking", "practice"],
    meaning:
      "A contained copy of the real thing. You can change any setting and see the result at once, and nothing reaches the live version until you say so. Every page in this guide is a small sandbox.",
    useWhen: [
      "Learning a tool, trying settings, testing payments or imports",
      "Changes that are hard to undo once people see them",
    ],
    avoidWhen: [
      "The change is small and easy to undo",
      "People cannot tell which copy they are in",
    ],
    related: ["affordance", "wireframe", "rice-the-design"],
    prompt: { phrase: "sandbox mode", pairsWith: ["affordance", "spatial-flow"] },
    demo: { renderer: "css-svg", module: "sandbox" },
    status: "reviewed",
  },
  parallax: {
    id: "parallax",
    name: "Parallax",
    aliases: ["parallax scrolling"],
    category: "motion",
    tags: ["motion", "depth", "layers", "depth layers", "multiplane", "background moves slower", "side scroller"],
    meaning:
      "As you scroll or move the view, things in front slide by fast and things at the back move slowly, as seen from a train window. The picture is split into layers with different speeds, and your eye sees the difference as depth.",
    useWhen: [
      "A flat scene should feel deep: game backgrounds, big pictures at the top of a page, cards that tilt",
      "The movement follows the person's own scroll or pointer",
    ],
    avoidWhen: [
      "Text that people need to read rides on a moving layer",
      "People have set their device to reduced motion: this movement can make them dizzy or sick",
    ],
    related: ["isometric", "spatial-flow", "easing-curve"],
    prompt: { phrase: "add parallax", pairsWith: ["isometric", "easing-curve"] },
    demo: { renderer: "css-svg", module: "parallax" },
    status: "reviewed",
  },
  "impact-frame": {
    id: "impact-frame",
    name: "Impact Frame",
    aliases: [],
    category: "motion",
    tags: [
      "shock frame", "manga flash", "inverted frame", "white flash", "hit flash", "smear frame", "anime hit",
      "black and white flash", "speed lines", "punch", "impact", "game feel",
    ],
    meaning:
      "In a cartoon or a game, one drawing that looks very different from all the others, often plain black and white. It flashes for a tiny moment when something is hit. It is gone at once, but you feel it.",
    useWhen: [
      "One big moment should feel strong: a final blow, a goal, a sale",
      "The motion is right, and the hit still feels soft",
    ],
    avoidWhen: [
      "Every hit gets one: soon nobody feels any of them",
      "Flashes would come more than three times in a second, or the viewer asked for less motion: flashing can start a seizure",
    ],
    related: ["hitstop", "squash-and-stretch", "easing-curve", "halftone"],
    prompt: {
      phrase: "add an impact frame when it lands",
      pairsWith: ["hitstop", "squash-and-stretch"],
    },
    demo: { renderer: "css-svg", module: "impact-frame" },
    illustration: "impact-frame-drawing",
    status: "reviewed",
  },
  shader: {
    id: "shader",
    name: "Shader",
    aliases: ["shader program"],
    category: "shaders",
    tags: [
      "glsl", "hlsl", "vertex shader", "fragment shader", "opengl", "3d", "GPU program", "wavy water",
      "surface effects", "graphics card", "code for every pixel",
    ],
    meaning:
      "A small program that runs on the graphics card and decides how a shape looks. The vertex shader puts every corner of the shape in its place, then the fragment shader gives every pixel its color. With another shader, the same model turns from real to cartoon.",
    useWhen: [
      "Light, water, terrain, glows and other looks that a picture alone can't give",
      "Effects that change every pixel in every frame",
    ],
    avoidWhen: [
      "Looks that a ready-made material, or plain CSS on a web page, already gives you",
      "Work that isn't drawing, like layout or game rules",
    ],
    related: ["phong-attenuation", "toon-cel-shading", "fbm-terrain", "cubemap-skybox"],
    prompt: {
      phrase: "GLSL vertex and fragment shader",
      modelHints: ["Name the language: HLSL for Unity and DirectX, GLSL for OpenGL, and in a web browser GLSL for WebGL or WGSL for WebGPU"],
      pairsWith: ["phong-attenuation", "toon-cel-shading", "fbm-terrain", "cubemap-skybox"],
    },
    demo: { renderer: "glsl-shader", module: "shader" },
    status: "reviewed",
  },
  "fresnel-shader": {
    id: "fresnel-shader",
    name: "Fresnel Shader",
    aliases: ["Fresnel effect"],
    category: "shaders",
    tags: [
      "glsl", "rim", "glass", "rim light", "glowing outline", "glowing edges", "shinier from the side",
      "holographic",
    ],
    meaning:
      "A shape glows at its rim and stays plain where it faces you, like a force field or a hologram. The more the surface turns away from you, the stronger the glow. Water does the same with reflections: a lake is clear at your feet and a mirror far out.",
    useWhen: ["Rim glows, glass, water, force fields"],
    avoidWhen: ["Flat 2D UI, where nothing turns away from you"],
    related: ["pbr-material", "bloom", "dithering", "glassmorphism"],
    prompt: {
      phrase: "Fresnel rim effect",
      modelHints: ["For a shader in GLSL, give the formula of the glow: pow(1.0 - dot(n, v), p), where p is the Fresnel power"],
      pairsWith: ["pbr-material", "glassmorphism"],
    },
    demo: { renderer: "glsl-shader", module: "fresnel" },
    status: "reviewed",
  },
  dithering: {
    id: "dithering",
    name: "Dithering",
    aliases: ["dither"],
    category: "shaders",
    tags: [
      "palette", "retro", "banding", "Bayer dither", "ordered dithering", "checkerboard", "speckles",
      "fakes more colors", "old computer", "old game look",
    ],
    meaning:
      "A picture has only a few colors, yet light fades into dark without hard stripes. Pixels of two shades are mixed in a fine pattern, and your eye sees a shade in between. Ordered Bayer dithering repeats one small pattern, which gives the retro look.",
    useWhen: ["Retro looks, e-ink style, or skies and shadows that break into stripes, called banding"],
    avoidWhen: ["Photographic realism, tiny text"],
    related: ["halftone", "pixel-art", "fresnel-shader", "low-poly"],
    prompt: {
      phrase: "ordered Bayer dithering",
      pairsWith: ["low-poly", "isometric"],
    },
    demo: { renderer: "glsl-shader", module: "dither" },
    status: "reviewed",
  },
  halftone: {
    id: "halftone",
    name: "Halftone",
    aliases: [],
    category: "art-styles",
    tags: [
      "style", "print", "dots", "halftone dots", "halftone screen", "comic book", "newspaper photo",
      "different size dots",
    ],
    meaning:
      "A picture made of evenly spaced dots, the way newspapers print photos. The dots are big where it is dark and small where it is light, so one ink can show many shades. From a distance the dots blend together.",
    useWhen: ["A print, comic or pop-art look", "A picture must work in one or two flat colors"],
    avoidWhen: [
      "Small sizes, where a dot is as big as a detail",
      "The picture gets scaled on screen: the dots can turn into wavy stripes, called moire",
    ],
    related: ["dithering", "pixel-art", "toon-cel-shading"],
    prompt: {
      phrase: "render it as a halftone",
      pairsWith: ["dithering", "toon-cel-shading"],
    },
    demo: { renderer: "canvas-2d", module: "halftone" },
    status: "reviewed",
  },
  "pbr-material": {
    id: "pbr-material",
    name: "PBR Material",
    aliases: ["physically based rendering"],
    category: "shaders",
    tags: [
      "3d", "material", "lighting", "metallic-roughness", "metalness", "realistic metal", "gold",
      "shiny or rough",
    ],
    meaning:
      "Physically based rendering describes a surface by a few properties modeled on real materials, like base color, roughness and metalness, so it looks right under any light.",
    useWhen: ["Product views and realistic assets"],
    avoidWhen: ["Toon or flat stylized shading"],
    related: ["fresnel-shader", "normal-mapping", "ambient-occlusion", "skeuomorphism"],
    prompt: {
      phrase: "PBR material",
      pairsWith: ["fresnel-shader", "cubemap-skybox"],
    },
    demo: { renderer: "r3f-3d", module: "pbr" },
    status: "reviewed",
  },
  "normal-mapping": {
    id: "normal-mapping",
    name: "Normal Mapping",
    aliases: ["Dot3 bump mapping"],
    category: "shaders",
    tags: [
      "lighting", "texture", "detail", "bump mapping", "normal map", "tangent-space normals", "fake bumps",
      "purple and blue picture", "brick wall",
    ],
    meaning:
      "A smooth surface seems to have dents and ridges that catch the light. A picture laid over it, the normal map, stores the normal of each spot: the direction it seems to face. The shape itself does not change, so its outline stays smooth.",
    useWhen: [
      "Fine relief such as bricks, pores, scratches or fabric, without more triangles",
      "The surface is seen from the front or from a distance",
    ],
    avoidWhen: [
      "The camera gets close at a low angle, where the flat outline gives it away",
      "The relief is so deep that it has to be part of the real shape",
    ],
    related: ["pbr-material", "ambient-occlusion", "phong-attenuation", "low-poly"],
    prompt: {
      phrase: "add a normal map",
      pairsWith: ["pbr-material", "phong-attenuation"],
    },
    demo: { renderer: "r3f-3d", module: "normalmap" },
    status: "reviewed",
  },
  "fbm-terrain": {
    id: "fbm-terrain",
    name: "fBm Terrain (Fractal Brownian Motion)",
    aliases: ["fractional Brownian motion", "fractal noise"],
    category: "shaders",
    tags: [
      "glsl", "noise", "terrain", "value noise terrain", "random mountains", "landscape", "amplitude",
      "frequency",
    ],
    meaning:
      "Hills that look natural, though nobody shaped them by hand. fBm adds up layers of noise, meaning smooth random bumps, and each layer, or octave, is finer and lower than the one before. The sum lifts the ground and sets its color, from deep water up to snow.",
    useWhen: ["Procedural terrain, clouds, rough natural surfaces"],
    avoidWhen: [
      "Shapes that must come out exactly as you planned them",
      "Weak devices, where many octaves at every point of the ground cost too much",
    ],
    related: ["phong-attenuation", "toon-cel-shading", "dithering"],
    prompt: {
      phrase: "GLSL fBm terrain shader",
      pairsWith: ["phong-attenuation", "toon-cel-shading"],
    },
    demo: { renderer: "glsl-shader", module: "fbm" },
    status: "reviewed",
  },
  "ambient-occlusion": {
    id: "ambient-occlusion",
    name: "Ambient Occlusion",
    aliases: ["AO"],
    category: "shaders",
    tags: [
      "lighting", "3d", "depth", "SSAO", "baked AO", "dark corners", "where walls meet",
      "soft shadows in corners", "crevices", "looks like it floats",
    ],
    meaning:
      "Darkens creases, corners and contact points, because nearby surfaces block part of the surrounding light there. It is what makes an object sit on the ground instead of floating above it.",
    useWhen: ["Objects look like they float above the ground", "A scene lit by soft sky light needs depth"],
    avoidWhen: [
      "Direct light and its shadows already carry the scene",
      "It is turned up until every edge has a dirty halo",
    ],
    related: ["specular-occlusion", "normal-mapping", "pbr-material", "phong-attenuation"],
    prompt: {
      phrase: "add ambient occlusion",
      pairsWith: ["pbr-material", "phong-attenuation"],
    },
    demo: { renderer: "r3f-3d", module: "ao" },
    status: "reviewed",
  },
  "specular-occlusion": {
    id: "specular-occlusion",
    name: "Specular Occlusion",
    aliases: ["specular AO", "reflection occlusion"],
    category: "shaders",
    tags: [
      "glsl", "reflections", "ambient occlusion", "pbr", "glowing cracks", "crevices", "cavities",
      "too bright inside",
    ],
    meaning:
      "Grooves in shiny things stop glowing with light that cannot get in. Ambient occlusion darkens soft light in corners, the same from every angle. Specular occlusion darkens reflections, so it also depends on your viewing angle and how smooth the surface is.",
    useWhen: [
      "Creases glow on shiny or metal things that reflect an environment map, a picture of their surroundings",
      "You have ambient occlusion already and want reflections to respect it",
    ],
    avoidWhen: [
      "Shiny things that should mirror bright neighbors: it can only darken, so use ray tracing there",
      "Highlights of direct lights, which need shadows instead",
      "Occlusion that reaches across a whole room: the walls block everything, so reflections turn black",
    ],
    related: ["ambient-occlusion", "pbr-material", "fresnel-shader", "cubemap-skybox"],
    prompt: {
      phrase: "specular occlusion",
      modelHints: [
        "Say which roughness the formula takes: this one takes the roughness squared, and with the plain value a surface counts as rougher than it is",
        "Three.js already does this for a PBR material with an ambient occlusion texture, its aoMap, but counts roughness and bounced light differently, so its numbers differ",
      ],
      pairsWith: ["ambient-occlusion", "pbr-material", "cubemap-skybox"],
    },
    demo: { renderer: "glsl-shader", module: "specocc" },
    status: "reviewed",
  },
  "toon-cel-shading": {
    id: "toon-cel-shading",
    name: "Toon / Cel Shading",
    aliases: ["toon shader"],
    category: "shaders",
    tags: ["glsl", "stylized", "bands", "cartoon look", "anime", "flat shadows"],
    meaning:
      "A 3D shape that looks like a cel, a painted sheet from a hand-drawn cartoon. The light on it snaps to a few flat shades with hard edges, where real light fades smoothly. A hard highlight and a bright rim along the outline often go on top.",
    useWhen: ["Stylized games and cel animation looks"],
    avoidWhen: ["Realistic lighting", "Subtle smooth gradients"],
    related: ["phong-attenuation", "halftone", "fresnel-shader", "fbm-terrain"],
    prompt: {
      phrase: "toon shader in GLSL",
      pairsWith: ["fresnel-shader", "phong-attenuation"],
    },
    demo: { renderer: "glsl-shader", module: "toon" },
    status: "reviewed",
  },
  "phong-attenuation": {
    id: "phong-attenuation",
    name: "Phong + Attenuation",
    aliases: ["Phong lighting"],
    category: "shaders",
    tags: [
      "glsl", "lighting", "point light", "distance falloff", "shiny highlight", "light bulb",
      "fades far away", "diffuse", "specular",
    ],
    meaning:
      "A shape near a lamp gets a bright side and a small shiny spot, and dims as the lamp moves away. Phong lighting is the classic recipe: a faint light all over, plus the bright side, plus the shiny spot. Attenuation is the dimming with distance.",
    useWhen: [
      "Simple real time lighting and learning shading",
      "Lamps, torches and other point lights that should get dimmer with distance",
    ],
    avoidWhen: [
      "Materials that have to look real: use PBR instead",
      "Scenes with many lights, because each one adds work for every pixel",
    ],
    related: ["pbr-material", "normal-mapping", "toon-cel-shading", "fresnel-shader"],
    prompt: {
      phrase: "Phong fragment shader with attenuation",
      pairsWith: ["pbr-material", "toon-cel-shading"],
    },
    demo: { renderer: "glsl-shader", module: "phong" },
    status: "reviewed",
  },
  bloom: {
    id: "bloom",
    name: "Bloom",
    aliases: ["glow", "light bloom"],
    category: "shaders",
    tags: [
      "post-processing", "light", "HDR bloom", "neon signs", "hazy", "dreamy", "bright lights",
      "light spills over",
    ],
    meaning:
      "Bright parts of the picture spill a soft glow over what is around them, the way a camera lens or the eye does with strong light. It is added after the scene is drawn: keep the bright pixels, blur them, add them back.",
    useWhen: [
      "Lamps, neon, screens, fire or magic should read as sources of light",
      "A dark scene needs its highlights to feel bright",
    ],
    avoidWhen: [
      "The threshold is so low that everything glows and the picture turns to fog",
      "Text or UI sits in the glow and loses its contrast",
    ],
    related: ["shader", "pbr-material", "fresnel-shader", "toon-cel-shading"],
    prompt: {
      phrase: "add bloom",
      pairsWith: ["pbr-material", "fresnel-shader"],
    },
    demo: { renderer: "r3f-3d", module: "bloom" },
    status: "reviewed",
  },
  "cubemap-skybox": {
    id: "cubemap-skybox",
    name: "Cubemap Skybox",
    aliases: ["skybox"],
    category: "shaders",
    tags: [
      "glsl", "environment", "cubemap", "samplerCube", "surrounds the game world", "background box",
      "faraway sky",
    ],
    meaning:
      "The sky and far scenery are all around you and never come closer. They are six square pictures, together called a cubemap, on the inside of a box around the camera. That box is the skybox, and the direction you look in picks the spot you see.",
    useWhen: ["Skies and far scenery, and the surroundings that shiny things reflect"],
    avoidWhen: ["Backgrounds that should shift as you walk past them, called parallax, or clouds that move"],
    related: ["pbr-material", "fresnel-shader", "isometric"],
    prompt: {
      phrase: "cubemap skybox",
      modelHints: ["Use gl_Position = pos.xyww so the sky stays behind everything else"],
      pairsWith: ["pbr-material", "fresnel-shader"],
    },
    demo: { renderer: "glsl-shader", module: "skybox" },
    status: "reviewed",
  },
  "mesh-gradient": {
    id: "mesh-gradient",
    name: "Mesh Gradient",
    aliases: ["gradient mesh"],
    category: "visual-styles",
    tags: [
      "style", "color", "background", "aurora gradient", "blurred blobs", "soft color blobs",
      "multicolor wallpaper", "dreamy", "wavy",
    ],
    meaning:
      "Soft clouds of color that melt into each other, like colored light on a wall. Each color sits at its own point and blends into the others on all sides, while the usual linear gradient changes color along one straight line.",
    useWhen: [
      "A card or the top of a page needs color and depth without a picture",
      "A brand's colors should feel fluid instead of striped",
    ],
    avoidWhen: [
      "Text sits on it and its contrast was not checked at every spot",
      "Opposite colors meet and blend to a dull brown or gray in between",
    ],
    related: ["glassmorphism", "dithering", "visual-hierarchy"],
    prompt: {
      phrase: "use a mesh gradient",
      pairsWith: ["glassmorphism"],
    },
    demo: { renderer: "canvas-2d", module: "meshgradient" },
    status: "reviewed",
  },
  glassmorphism: {
    id: "glassmorphism",
    name: "Glassmorphism",
    aliases: [],
    category: "visual-styles",
    tags: [
      "blur", "overlay", "translucent", "frosted glass", "backdrop blur", "see-through panel", "misty window",
      "blurry",
    ],
    meaning:
      "Frosted translucent panels that blur what sits behind them, with a thin light border. Depth comes from blur, not heavy shadow.",
    useWhen: ["Overlays and cards over rich imagery"],
    avoidWhen: ["Dense text or busy backdrops where contrast fails"],
    related: ["bento-grid", "mesh-gradient", "fresnel-shader", "skeuomorphism"],
    prompt: {
      phrase: "glassmorphism",
      pairsWith: ["bento-grid", "fresnel-shader"],
    },
    demo: { renderer: "css-svg", module: "glass" },
    status: "reviewed",
  },
  neumorphism: {
    id: "neumorphism",
    name: "Neumorphism",
    aliases: ["soft UI", "neomorphism"],
    category: "visual-styles",
    tags: ["style", "shadow", "depth", "soft buttons", "puffy", "raised"],
    meaning:
      "Buttons and panels look softly pushed out of the background or pressed into it. They have the same color as the background, so two soft shadows draw their shape: one lighter and one darker than the background, on opposite sides.",
    useWhen: [
      "A few buttons and sliders that should look calm and soft to the touch",
      "Panels that work like a real device: music players, thermostats, dials",
    ],
    avoidWhen: [
      "People must find the buttons fast: their edges are faint by design",
      "Crowded screens, or text on the soft shapes without enough contrast",
    ],
    related: ["skeuomorphism", "glassmorphism", "neo-brutalism", "affordance"],
    prompt: {
      phrase: "use neumorphism",
      pairsWith: ["skeuomorphism", "affordance"],
    },
    demo: { renderer: "css-svg", module: "neumorph" },
    status: "reviewed",
  },
  skeuomorphism: {
    id: "skeuomorphism",
    name: "Skeuomorphism",
    aliases: [],
    category: "visual-styles",
    tags: ["texture", "knobs", "tactile", "skeuo", "leather", "wood", "imitates real things", "old phone icons"],
    meaning:
      "Buttons and other parts of a screen that look like real objects, for example a metal switch or a paper notebook. The look comes from drawn texture, shine and shadows.",
    useWhen: ["Audio tools, knobs and switches, or a small detail that should make people smile"],
    avoidWhen: ["Crowded work screens, where heavy buttons and frames pull the eye away from the content"],
    related: ["affordance", "glassmorphism", "neumorphism", "pbr-material"],
    prompt: {
      phrase: "skeuomorphic controls",
      pairsWith: ["affordance", "pbr-material"],
    },
    demo: { renderer: "css-svg", module: "skeuo" },
    status: "reviewed",
  },
  "neo-brutalism": {
    id: "neo-brutalism",
    name: "Neo-brutalism",
    aliases: ["neubrutalism"],
    category: "visual-styles",
    tags: ["style", "bold", "outline", "brutalist UI", "chunky", "raw", "thick borders", "loud"],
    meaning:
      "Thick black outlines, flat bright colors and hard shadows with no blur. It looks bold and a little rough on purpose, the opposite of soft, polished screens.",
    useWhen: ["A brand wants to look bold, playful or handmade", "People must see at a glance what is a button"],
    avoidWhen: [
      "The product has to feel calm, formal or premium",
      "Crowded data screens, where a heavy border on everything tires the eye",
    ],
    related: ["neumorphism", "glassmorphism", "affordance", "visual-hierarchy"],
    prompt: {
      phrase: "use neo-brutalism",
      pairsWith: ["affordance", "visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "brutal" },
    status: "reviewed",
  },
  isometric: {
    id: "isometric",
    name: "Isometric",
    aliases: ["isometric projection"],
    category: "art-styles",
    tags: [
      "projection", "games", "diagrams", "axonometric", "orthographic", "iso", "tilted view from above",
      "city builder", "strategy game", "diamond tiles", "parallel lines",
    ],
    meaning:
      "3D objects seen from above and from a corner, as in many diagrams and games. Nothing gets smaller with distance: a block at the back is as big as one in front. Upright edges stay upright and the others slant at 30 degrees, or a bit less.",
    useWhen: ["Diagrams, game scenes, pictures that show what a product does"],
    avoidWhen: ["Real depth or perspective matters"],
    related: ["low-poly", "voxel", "bento-grid", "spatial-flow"],
    prompt: {
      phrase: "isometric projection",
      pairsWith: ["low-poly", "bento-grid"],
    },
    demo: { renderer: "r3f-3d", module: "iso" },
    status: "reviewed",
  },
  "pixel-art": {
    id: "pixel-art",
    name: "Pixel Art",
    aliases: ["dot art"],
    category: "art-styles",
    tags: [
      "style", "retro", "palette", "8-bit", "16-bit", "sprite art", "old video game", "graphics",
      "characters", "tiny squares", "blocky",
    ],
    meaning:
      "Pictures built from few, visible pixels and a short list of colors. Every pixel is placed on purpose, and the picture is scaled up with hard edges, never blurred.",
    useWhen: ["A retro or handheld-game look", "Game figures and objects, called sprites, and icons that must stay readable at tiny sizes"],
    avoidWhen: [
      "Photos or smooth gradients must survive",
      "The art cannot be scaled by whole numbers: at 2.5 times, some pixels come out bigger than others",
    ],
    related: ["dithering", "voxel", "halftone", "isometric"],
    prompt: {
      phrase: "draw it as pixel art",
      pairsWith: ["dithering", "isometric"],
    },
    demo: { renderer: "canvas-2d", module: "pixelart" },
    status: "reviewed",
  },
  "low-poly": {
    id: "low-poly",
    name: "Low Poly",
    aliases: [],
    category: "art-styles",
    tags: ["lowpoly", "triangles", "flat shading", "stylized", "faceted", "simple 3D shapes", "early 3D games", "chunky models"],
    meaning:
      "Pictures and 3D shapes that look cut like a diamond or folded from paper. They are built from a small number of flat triangles, each in a single color, so every edge shows. Poly is short for polygon, a flat shape with straight sides.",
    useWhen: ["Scenes that should not look real, and big backgrounds at the top of a page"],
    avoidWhen: ["Faces, fine detail, text"],
    related: ["isometric", "voxel", "dithering", "pbr-material"],
    prompt: {
      phrase: "low poly style",
      pairsWith: ["isometric", "dithering"],
    },
    demo: { renderer: "r3f-3d", module: "lowpoly" },
    status: "reviewed",
  },
  voxel: {
    id: "voxel",
    name: "Voxel",
    aliases: ["3D pixel"],
    category: "art-styles",
    tags: ["style", "3d", "grid", "voxel art", "blocky", "cubes", "building blocks", "minecraft"],
    meaning:
      "In voxel art, things look built from small cubes, like toy blocks. Each cube shows one voxel, the 3D version of a pixel: a single cell of a grid that has depth too. The finer the grid, the less blocky it looks.",
    useWhen: ["A playful, toy-like or retro 3D look", "Worlds that people dig, build or break block by block"],
    avoidWhen: [
      "Smooth curves or thin details matter",
      "The cubes get too small to see: then use an ordinary 3D model, a mesh of triangles",
    ],
    related: ["low-poly", "pixel-art", "isometric"],
    prompt: {
      phrase: "build it from voxels",
      pairsWith: ["isometric", "low-poly"],
    },
    demo: { renderer: "r3f-3d", module: "voxel" },
    status: "reviewed",
  },
  "spring-physics": {
    id: "spring-physics",
    name: "Spring Physics",
    aliases: ["spring animation"],
    category: "motion",
    tags: [
      "animation", "gesture", "interruptible", "stiffness", "damping", "bouncy", "wobbles", "overshoots",
      "settles", "feels natural",
    ],
    meaning:
      "Things move as if a metal spring pulled them into place, often with a small bounce. You set the spring, not a time: stiffness is how hard it pulls, and damping is how soon the bouncing stops. Send something back halfway, and it turns without a jump.",
    useWhen: ["Things people swipe, or drag and let go, and parts of a page that change place"],
    avoidWhen: ["The timing must be exact, like motion matched to a video, or a loading circle"],
    related: ["easing-curve", "squash-and-stretch", "coyote-time", "spatial-flow"],
    prompt: {
      phrase: "animate with a spring",
      pairsWith: ["easing-curve", "coyote-time"],
    },
    demo: { renderer: "css-svg", module: "spring" },
    status: "reviewed",
  },
  stagger: {
    id: "stagger",
    name: "Stagger",
    aliases: ["staggered animation"],
    category: "motion",
    tags: [
      "motion", "timing", "lists", "cascade", "sequenced entrance", "one after another", "one by one",
      "slight delay",
    ],
    meaning:
      "Items animate one after another, or in waves, instead of all at once. A small fixed delay between them leads the eye through the group.",
    useWhen: ["A list or grid appears and its order matters", "You want to show that the items belong together"],
    avoidWhen: [
      "The list is long: the delays add up and the last item arrives late",
      "People see it on every visit and have to wait for it each time",
    ],
    related: ["easing-curve", "spring-physics", "visual-hierarchy"],
    prompt: {
      phrase: "stagger the items",
      pairsWith: ["easing-curve", "spring-physics"],
    },
    demo: { renderer: "css-svg", module: "stagger" },
    status: "reviewed",
  },
  "easing-curve": {
    id: "easing-curve",
    name: "Easing Curve",
    aliases: ["easing function"],
    category: "motion",
    tags: [
      "animation", "timing", "bezier", "cubic-bezier", "timing function", "slows down at the end", "robotic", "same speed",
      "smooth animation",
    ],
    meaning:
      "How a movement speeds up and slows down on its way, drawn as a curve: steep is fast, flat is slow. A straight line is one even speed, like a machine. The curve called ease-out starts fast and ends gently, good for things that appear on screen.",
    useWhen: ["A movement that takes a set time, like a menu opening"],
    avoidWhen: ["Things people drag: let them follow the finger, then use a spring when it lets go"],
    related: ["spring-physics", "stagger", "coyote-time", "spatial-flow"],
    prompt: {
      phrase: "cubic-bezier easing curve",
      pairsWith: ["spring-physics", "spatial-flow"],
    },
    demo: { renderer: "css-svg", module: "easing" },
    status: "reviewed",
  },
  "squash-and-stretch": {
    id: "squash-and-stretch",
    name: "Squash and Stretch",
    aliases: [],
    category: "motion",
    tags: [
      "motion", "animation principle", "weight", "elastic deformation", "rubbery", "flattens when it lands",
      "cartoon bounce",
    ],
    meaning:
      "A moving shape stretches along its path when it is fast and squashes flat when it hits something, so it feels soft and alive instead of stiff. Its volume, the space it fills, stays the same: the flatter it gets, the wider it gets.",
    useWhen: ["Characters, mascots and playful buttons that should feel alive", "A bounce or an impact needs weight"],
    avoidWhen: [
      "The thing is meant to be hard: a bowling ball, a card, a window",
      "Serious or crowded screens, where bouncing buttons distract",
    ],
    related: ["spring-physics", "easing-curve", "stagger"],
    prompt: {
      phrase: "add squash and stretch",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "css-svg", module: "squash" },
    status: "reviewed",
  },
};

function defaultPrompt(id: SpecimenId): string {
  const definition: Sandbox = sandboxes[id];
  return promptText(renderPrompt(definition, initialValues(definition.params)));
}

export const registry: Record<string, TermEntry> = Object.fromEntries(
  specimenOrder.map((id) => [
    id,
    {
      ...terms[id],
      sources: sources[id],
      prompt: { ...terms[id].prompt, fullPrompt: defaultPrompt(id) },
    },
  ]),
);
