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
    tags: ["layout", "fidelity", "planning", "lo-fi mockup", "layout sketch"],
    meaning:
      "A rough sketch of a screen that shows layout, content blocks and flow before any visual design. It runs from lo-fi boxes to grayscale with real labels. Add the final color and type, and it is a mockup.",
    useWhen: ["Aligning on layout before styling", "Testing a flow cheaply"],
    avoidWhen: [
      "You need to judge color, type or motion",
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
    tags: ["type", "contrast", "layout", "squint test"],
    meaning:
      "The order the eye reads a screen, set by size, weight, contrast, color and spacing.",
    useWhen: ["Any screen with competing elements"],
    avoidWhen: ["Everything is bold, so nothing leads"],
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
    aliases: ["modular scale", "typographic scale"],
    category: "ui",
    tags: ["type", "system", "consistency", "font size scale"],
    meaning:
      "A short list of font sizes that grow from one base size by one ratio. Every heading and label takes a step from the list, so the sizes look related instead of picked one by one.",
    useWhen: [
      "Starting a design system or a new product",
      "A screen has collected too many font sizes that are almost the same",
    ],
    avoidWhen: [
      "A single poster or hero, where each size is tuned by eye",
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
    tags: ["layout", "dashboard", "tiles", "modular tiles"],
    meaning:
      "A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box.",
    useWhen: ["Feature overviews and dashboards"],
    avoidWhen: ["Long linear reading", "Dense data tables"],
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
    tags: ["loading", "layout", "perceived speed", "shimmer", "content placeholder"],
    meaning:
      "Gray shapes in the layout of the content, shown while it loads. The page keeps its shape, so nothing jumps when the real content arrives.",
    useWhen: [
      "Content takes longer than a moment, and you know its layout",
      "Lists, cards and feeds that fill in piece by piece",
    ],
    avoidWhen: [
      "The wait is under about a third of a second: show nothing",
      "You cannot predict the layout, or there is no content to wait for: use a spinner or a progress bar",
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
    tags: ["resize", "panel", "corners", "border image"],
    meaning:
      "Slice an image into nine regions so the corners stay fixed while the edges and center stretch. It resizes without distorting corners.",
    useWhen: ["Resizable panels, chat bubbles, buttons"],
    avoidWhen: ["Detailed textures that must not stretch"],
    related: ["bento-grid", "skeuomorphism", "rice-the-design"],
    prompt: {
      phrase: "nine-patch panel",
      modelHints: ["Ask for border-image-slice or a 9-slice sprite"],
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
    tags: ["theme", "terminal", "tokens", "theme tokens", "custom palette"],
    meaning:
      "Customize an interface until it feels distinctive and personal, borrowed from Linux ricing. Often a terminal UI with a custom palette, glyphs and status line.",
    useWhen: ["Developer tools where character matters"],
    avoidWhen: ["Contrast drops or it breaks on other terminals"],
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
    tags: ["content", "onboarding", "feedback", "no-data state"],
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
    tags: ["interaction", "buttons", "cues", "pressable"],
    meaning:
      "An affordance is an action an object actually supports, such as click, drag or edit. Signifiers are the perceivable cues, like shadow, border, hover lift, cursor, icon or focus ring, that show where and how to act.",
    useWhen: ["Primary actions, drag handles, toggles"],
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
    tags: ["complexity", "forms", "focus", "staged disclosure", "show more", "advanced options"],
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
    tags: ["timing", "games", "forgiveness", "input forgiveness", "late jump"],
    meaning:
      "Coyote time is a short grace window after a jump input stops being valid, so a late press still counts. Named for the cartoon coyote who hangs in the air after running off a cliff. It is not jump buffering, which stores a press made before landing.",
    useWhen: ["Drag and drop, hover menus, jump inputs"],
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
    aliases: ["input queue", "buffer window"],
    category: "ux-flow",
    tags: ["game feel", "timing", "forgiveness", "jump buffering"],
    meaning:
      "A press that comes a moment too early still counts. The game remembers it for a short time and acts on it as soon as it can, such as a jump pressed just before landing.",
    useWhen: [
      "An action is only possible at an exact moment, such as landing or the end of an attack",
      "Players say the controls eat their presses",
    ],
    avoidWhen: [
      "The window is so long that an old press fires as a surprise",
      "A press must never repeat by itself, such as paying or deleting",
    ],
    related: ["coyote-time", "affordance", "spring-physics"],
    prompt: {
      phrase: "add input buffering",
      pairsWith: ["coyote-time"],
    },
    demo: { renderer: "canvas-2d", module: "inputbuffer" },
    status: "reviewed",
  },
  "spatial-flow": {
    id: "spatial-flow",
    name: "Spatial Flow",
    aliases: [],
    category: "ux-flow",
    tags: ["navigation", "depth", "mobile", "spatial navigation", "depth navigation"],
    meaning:
      "Navigation that keeps people oriented by moving screens through consistent space. Forward pushes the current layer back, going back reverses it.",
    useWhen: ["Drill-down flows, mobile and spatial computing apps"],
    avoidWhen: ["Frequent switches between peers, like tabs"],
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
    tags: ["feedback", "latency", "state", "instant feedback"],
    meaning:
      "The interface shows the result of an action at once, before the server has answered. If the server says no, it takes the change back and says why.",
    useWhen: [
      "The action almost always works: a like, a check mark, a rename, a new order",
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
    tags: ["preview", "safety", "undo", "test mode"],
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
    tags: ["motion", "depth", "layers", "depth layers", "multiplane"],
    meaning:
      "Layers that are meant to be near move farther than layers that are far when the view moves. The difference in speed is what the eye reads as depth.",
    useWhen: [
      "A flat scene should feel deep: game backgrounds, hero pictures, cards that tilt",
      "The movement follows the person's own scroll or pointer",
    ],
    avoidWhen: [
      "Text that people need to read rides on a moving layer",
      "People asked for reduced motion: it can cause dizziness and nausea",
    ],
    related: ["isometric", "spatial-flow", "easing-curve"],
    prompt: { phrase: "add parallax", pairsWith: ["isometric", "easing-curve"] },
    demo: { renderer: "css-svg", module: "parallax" },
    status: "reviewed",
  },
  shader: {
    id: "shader",
    name: "Shader",
    aliases: ["shader program"],
    category: "shaders",
    tags: ["glsl", "hlsl", "vertex shader", "fragment shader", "opengl", "3d", "GPU program"],
    meaning:
      "A small program that runs on the graphics card and decides how a shape looks. The vertex shader puts every corner of the shape in its place, then the fragment shader gives every pixel its color. With another shader, the same model turns from real to cartoon.",
    useWhen: [
      "Light, water, terrain, glows and other looks that a picture alone can't give",
      "Effects that change every pixel in every frame",
    ],
    avoidWhen: [
      "Looks that plain CSS or a ready-made material already gives you",
      "Work that isn't drawing, like layout or game rules",
    ],
    related: ["phong-attenuation", "toon-cel-shading", "fbm-terrain", "cubemap-skybox"],
    prompt: {
      phrase: "GLSL vertex and fragment shader",
      modelHints: ["Name the language: GLSL for OpenGL and WebGL, HLSL for Unity and DirectX, WGSL for WebGPU"],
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
    tags: ["glsl", "rim", "glass", "rim light"],
    meaning:
      "Surfaces look brighter or more reflective at glancing angles. It drives rim light, glass edges and holographic glows.",
    useWhen: ["Rim glows, glass, water, force fields"],
    avoidWhen: ["Flat 2D UI with no surface normals"],
    related: ["pbr-material", "bloom", "dithering", "glassmorphism"],
    prompt: {
      phrase: "Fresnel rim effect",
      modelHints: ["Say pow(1.0 - dot(n, v), p) for GLSL"],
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
    tags: ["palette", "retro", "banding", "Bayer dither", "ordered dithering"],
    meaning:
      "Trade color depth for a pattern of dots so a small palette reads as a smooth gradient. Ordered Bayer dithering gives the retro look.",
    useWhen: ["Retro looks, fixing banding, e-ink style"],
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
    tags: ["style", "print", "dots", "halftone dots", "halftone screen"],
    meaning:
      "Shades made from dots of one ink that grow and shrink on a fixed grid, the way newspapers print photographs. From a distance the dots blend into tones.",
    useWhen: ["A print, comic or pop-art look", "A picture must work in one or two flat colors"],
    avoidWhen: [
      "Small sizes, where a dot is as big as a detail",
      "The picture gets scaled on screen: grids of dots turn into moire stripes",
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
    tags: ["3d", "material", "lighting", "metallic-roughness", "metalness"],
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
    tags: ["lighting", "texture", "detail", "bump mapping", "normal map", "tangent-space normals"],
    meaning:
      "A texture that stores a direction for every pixel, so light reacts as if the surface had dents and ridges. The shape itself stays flat, which shows at its outline.",
    useWhen: [
      "Fine relief such as bricks, pores, scratches or fabric, without more triangles",
      "The surface is seen from the front or from a distance",
    ],
    avoidWhen: [
      "The camera gets close at a low angle, where the flat outline gives it away",
      "The relief is deep enough to need real geometry",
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
    aliases: ["fBm", "fractional Brownian motion", "fractal noise"],
    category: "shaders",
    tags: ["glsl", "noise", "terrain", "value noise terrain"],
    meaning:
      "Layer several octaves of smooth value noise, each at a higher frequency and lower amplitude, to build natural looking height. The shader displaces vertices by it, gets normals from the height gradient with finite differences, and colors six biome bands: deep water, shallow water, sand, grass, rock and snow.",
    useWhen: ["Procedural terrain, clouds, rough natural surfaces"],
    avoidWhen: [
      "Precise authored shapes",
      "Targets where many octaves per vertex cost too much",
    ],
    related: ["phong-attenuation", "toon-cel-shading", "dithering"],
    prompt: {
      phrase: "GLSL 410 fBm terrain shader",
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
    tags: ["lighting", "3d", "depth", "SSAO", "baked AO"],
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
    tags: ["glsl", "reflections", "ambient occlusion", "pbr"],
    meaning:
      "Darkening the light a surface reflects from its surroundings where nearby geometry blocks it, so creases and cavities stop glowing. It is not ambient occlusion multiplied in: a smooth surface facing you keeps more than that, one seen edge-on keeps less, and a rough one gets just the ambient occlusion.",
    useWhen: [
      "Shiny or metal surfaces lit by an environment map, where creases glow",
      "You have ambient occlusion already and want reflections to respect it",
    ],
    avoidWhen: [
      "Shiny things that should mirror bright neighbors, since it can only darken. Trace those reflections",
      "Highlights of direct lights, which need shadows instead",
      "Occlusion measured over a whole room, which turns reflections black",
    ],
    related: ["ambient-occlusion", "pbr-material", "fresnel-shader", "cubemap-skybox"],
    prompt: {
      phrase: "specular occlusion",
      modelHints: [
        "Say which roughness the formula takes: this one takes the roughness squared",
        "Three.js does this by itself for a material with an aoMap, but feeds in the plain roughness and brightens the result for bounced light, so its numbers differ",
      ],
      pairsWith: ["ambient-occlusion", "pbr-material", "cubemap-skybox"],
    },
    demo: { renderer: "glsl-shader", module: "specocc" },
    status: "reviewed",
  },
  "toon-cel-shading": {
    id: "toon-cel-shading",
    name: "Toon / Cel Shading",
    aliases: ["cel shading", "toon shader"],
    category: "shaders",
    tags: ["glsl", "stylized", "bands"],
    meaning:
      "Quantize the lighting into a few flat shades so a 3D surface reads like a cartoon cel. The shader snaps the diffuse light to steps, adds a stepped specular highlight and a Fresnel-style rim light from 1 - dot(V, N), then applies gamma correction.",
    useWhen: ["Stylized games and cel animation looks"],
    avoidWhen: ["Realistic lighting", "Subtle smooth gradients"],
    related: ["phong-attenuation", "halftone", "fresnel-shader", "fbm-terrain"],
    prompt: {
      phrase: "toon shader in GLSL 410",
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
    tags: ["glsl", "lighting", "point light", "distance falloff"],
    meaning:
      "Classic ambient plus diffuse plus specular lighting, all multiplied by a distance falloff. Attenuation is 1 / (constant + linear * d + quadratic * d^2), so a light gets dimmer the farther it is from the surface.",
    useWhen: [
      "Simple real time lighting and learning shading",
      "Point lights that should fall off with distance",
    ],
    avoidWhen: [
      "Physically based looks, use PBR instead",
      "Scenes with many lights and no batching",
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
    tags: ["post-processing", "light", "HDR bloom"],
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
    tags: ["glsl", "environment", "cubemap", "samplerCube"],
    meaning:
      "An environment backdrop stored as six square faces in a samplerCube. The shader samples it with the view direction, so wherever the camera looks it finds the matching face and spot.",
    useWhen: ["Environment backdrops and reflection sources"],
    avoidWhen: ["Backgrounds that need parallax or moving clouds"],
    related: ["pbr-material", "fresnel-shader", "isometric"],
    prompt: {
      phrase: "cubemap skybox",
      modelHints: ["Use gl_Position = pos.xyww so the sky sits at the far plane"],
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
    tags: ["style", "color", "background", "aurora gradient", "blurred blobs"],
    meaning:
      "Several colors placed at points on a surface and blended smoothly in every direction. Unlike a linear gradient it has no single direction, so it looks like soft colored light.",
    useWhen: [
      "A hero or a card needs color and depth without a picture",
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
    tags: ["blur", "overlay", "translucent", "frosted glass", "backdrop blur"],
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
    tags: ["style", "shadow", "depth"],
    meaning:
      "Soft UI: controls look pushed out of the background or pressed into it. Each one has the background's own color and two shadows, a light one toward the light and a dark one away from it.",
    useWhen: [
      "A calm, tactile look for a small set of controls",
      "Panels that mimic hardware: players, thermostats, dials",
    ],
    avoidWhen: [
      "People must find the buttons fast: their edges are faint by design",
      "Dense screens, or text on the soft shapes without enough contrast",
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
    tags: ["texture", "knobs", "tactile", "skeuo"],
    meaning:
      "Digital controls that imitate real objects with texture, highlights and shadows.",
    useWhen: ["Audio tools, knobs, switches, moments of delight"],
    avoidWhen: ["Dense productivity UI where chrome competes with content"],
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
    tags: ["style", "bold", "outline", "brutalist UI"],
    meaning:
      "Thick black outlines, flat loud colors and hard shadows with no blur. It looks drawn on purpose and a little raw, the opposite of soft, polished UI.",
    useWhen: ["A brand wants to look bold, playful or handmade", "Buttons must read as buttons at a glance"],
    avoidWhen: [
      "The product has to feel calm, formal or premium",
      "Dense data screens, where a heavy border on everything turns into noise",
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
    tags: ["projection", "games", "diagrams", "axonometric", "iso"],
    meaning:
      "Isometric projection shows 3D objects with an orthographic camera and 30 degree axes, so parallel lines stay parallel and size does not change with distance. Common in diagrams and games, though most games draw a close 2:1 version of it.",
    useWhen: ["Diagrams, game scenes, feature illustrations"],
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
    tags: ["style", "retro", "palette", "8-bit", "16-bit", "sprite art"],
    meaning:
      "Pictures built from few, visible pixels and a short list of colors. Every pixel is placed on purpose, and the picture is scaled up with hard edges, never blurred.",
    useWhen: ["A retro or handheld-game look", "Small sprites and icons that must stay readable at tiny sizes"],
    avoidWhen: [
      "Photos or smooth gradients must survive",
      "The art gets scaled by uneven amounts, which makes pixels of different sizes",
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
    aliases: ["lowpoly"],
    category: "art-styles",
    tags: ["triangles", "flat shading", "stylized", "faceted"],
    meaning:
      "Illustration or 3D built from a small number of flat shaded triangles.",
    useWhen: ["Stylized scenes and hero backgrounds"],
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
    tags: ["style", "3d", "grid", "voxel art", "blocky"],
    meaning:
      "One small cube on a 3D grid, the 3D version of a pixel. A voxel model is built from them, the way pixel art is built from squares, and the size of the grid decides how blocky it looks.",
    useWhen: ["A playful, toy-like or retro 3D look", "Worlds that people dig, build or break block by block"],
    avoidWhen: [
      "Smooth curves or thin details matter",
      "The grid is so fine that the cubes vanish: then use an ordinary mesh",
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
    tags: ["animation", "gesture", "interruptible", "stiffness", "damping"],
    meaning:
      "Animation driven by a simulated spring, set by stiffness and damping instead of a fixed duration. It stays interruptible and feels natural.",
    useWhen: ["Gestures, drag release, layout changes"],
    avoidWhen: ["Strict timing, like synced video or loaders"],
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
    tags: ["motion", "timing", "lists", "cascade", "sequenced entrance"],
    meaning:
      "Items animate one after another, or in waves, instead of all at once. A small fixed delay between them leads the eye through the group.",
    useWhen: ["A list or grid enters and its order matters", "You want to show that the items belong together"],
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
    aliases: ["easing"],
    category: "motion",
    tags: ["animation", "timing", "bezier", "cubic-bezier"],
    meaning:
      "A curve that describes how an animation's speed changes over time. Ease-out starts fast and settles, which suits things entering.",
    useWhen: ["Fixed duration transitions"],
    avoidWhen: ["Drags that should follow the finger, use a spring"],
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
    tags: ["motion", "animation principle", "weight", "elastic deformation"],
    meaning:
      "A moving shape stretches along its path when it is fast and squashes flat when it hits something, which makes it feel soft and alive instead of stiff. Its volume stays the same, so it still reads as one object.",
    useWhen: ["Characters, mascots and playful UI that should feel alive", "A bounce or an impact needs weight"],
    avoidWhen: [
      "The thing is meant to be hard: a bowling ball, a card, a window",
      "Serious or dense interfaces, where wobbling controls distract",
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
