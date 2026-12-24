import { sandboxes } from "@/data/sandboxes";
import { initialValues, promptText, renderPrompt, type Sandbox } from "@/lib/params";
import type { TermEntry } from "@/types/fieldguide";

export const specimenOrder = [
  "wireframe",
  "visual-hierarchy",
  "bento-grid",
  "skeleton-screen",
  "nine-patch",
  "rice-the-design",
  "affordance",
  "coyote-time",
  "input-buffering",
  "spatial-flow",
  "sandbox",
  "parallax",
  "shader",
  "fresnel-shader",
  "dithering",
  "pbr-material",
  "fbm-terrain",
  "ambient-occlusion",
  "toon-cel-shading",
  "phong-attenuation",
  "cubemap-skybox",
  "mesh-gradient",
  "glassmorphism",
  "neumorphism",
  "skeuomorphism",
  "neo-brutalism",
  "isometric",
  "low-poly",
  "spring-physics",
  "easing-curve",
  "squash-and-stretch",
] as const;

export type SpecimenId = (typeof specimenOrder)[number];

// The full prompt is missing here, because the term's sandbox settings write it.
type TermSource = Omit<TermEntry, "prompt"> & { prompt: Omit<TermEntry["prompt"], "fullPrompt"> };

const terms: Record<SpecimenId, TermSource> = {
  wireframe: {
    id: "wireframe",
    name: "Wireframe",
    aliases: ["lo-fi mockup", "layout sketch"],
    category: "ui",
    tags: ["layout", "fidelity", "planning"],
    meaning:
      "A rough sketch of a screen that shows layout, content blocks and flow before any visual design. Fidelity runs from lo-fi boxes to near-final hi-fi mockups.",
    useWhen: ["Aligning on layout before styling", "Testing a flow cheaply"],
    avoidWhen: [
      "You need to judge color, type or motion",
      "The structure is already settled",
    ],
    related: ["visual-hierarchy", "bento-grid", "affordance"],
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
    aliases: ["hierarchy", "squint test"],
    category: "ui",
    tags: ["type", "contrast", "layout"],
    meaning:
      "The order the eye reads a screen, set by size, weight, contrast, color and spacing.",
    useWhen: ["Any screen with competing elements"],
    avoidWhen: ["Everything is bold, so nothing leads"],
    related: ["wireframe", "affordance", "bento-grid"],
    prompt: {
      phrase: "strengthen the visual hierarchy",
      pairsWith: ["wireframe", "affordance"],
    },
    demo: { renderer: "css-svg", module: "hierarchy" },
    status: "reviewed",
  },
  "bento-grid": {
    id: "bento-grid",
    name: "Bento Grid",
    aliases: ["bento", "modular tiles"],
    category: "ui",
    tags: ["layout", "dashboard", "tiles"],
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
    aliases: ["skeleton loader", "content placeholder", "shimmer"],
    category: "ui",
    tags: ["loading", "layout", "perceived speed"],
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
    related: ["wireframe", "visual-hierarchy", "affordance"],
    prompt: {
      phrase: "show a skeleton screen while it loads",
      pairsWith: ["wireframe", "visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "skeleton" },
    status: "draft",
  },
  "nine-patch": {
    id: "nine-patch",
    name: "Nine-patch",
    aliases: ["9-slice", "nine slice", "border image"],
    category: "ui",
    tags: ["resize", "panel", "corners"],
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
    fromPost: true,
    demo: { renderer: "css-svg", module: "ninepatch" },
    status: "reviewed",
  },
  "rice-the-design": {
    id: "rice-the-design",
    name: "Rice the Design",
    aliases: ["ricing", "theme tokens", "custom palette"],
    category: "ui",
    tags: ["theme", "terminal", "tokens"],
    meaning:
      "Customize an interface until it feels distinctive and personal, borrowed from Linux ricing. Often a terminal UI with a custom palette, glyphs and status line.",
    useWhen: ["Developer tools where character matters"],
    avoidWhen: ["Contrast drops or it breaks on other terminals"],
    related: ["visual-hierarchy", "nine-patch", "skeuomorphism"],
    prompt: {
      phrase: "rice the terminal UI",
      pairsWith: ["visual-hierarchy", "nine-patch"],
    },
    fromPost: true,
    demo: { renderer: "css-svg", module: "rice" },
    status: "reviewed",
  },
  affordance: {
    id: "affordance",
    name: "Affordance",
    aliases: ["pressable", "action possibility"],
    category: "ux-flow",
    tags: ["interaction", "buttons", "cues"],
    meaning:
      "An affordance is an action an object actually supports, such as click, drag or edit. Signifiers are the perceivable cues, like shadow, border, hover lift, cursor, icon or focus ring, that show where and how to act.",
    useWhen: ["Primary actions, drag handles, toggles"],
    avoidWhen: ["Decorating static items so they look clickable"],
    related: ["visual-hierarchy", "skeuomorphism", "coyote-time"],
    prompt: {
      phrase: "affordances with clear signifiers",
      pairsWith: ["visual-hierarchy", "skeuomorphism"],
    },
    demo: { renderer: "css-svg", module: "affordance" },
    status: "reviewed",
  },
  "coyote-time": {
    id: "coyote-time",
    name: "Coyote Time",
    aliases: ["grace period", "input forgiveness", "late jump"],
    category: "ux-flow",
    tags: ["timing", "games", "forgiveness"],
    meaning:
      "Coyote time is a short grace window after a jump input stops being valid, so a late press still counts. Named for the cartoon coyote who hangs in the air after running off a cliff. It is not jump buffering, which stores a press made before landing.",
    useWhen: ["Drag and drop, hover menus, jump inputs"],
    avoidWhen: ["Security checks or anything unsafe when late"],
    related: ["affordance", "spatial-flow", "spring-physics"],
    prompt: {
      phrase: "coyote time",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    fromPost: true,
    demo: { renderer: "canvas-2d", module: "coyote" },
    status: "reviewed",
  },
  "input-buffering": {
    id: "input-buffering",
    name: "Input Buffering",
    aliases: ["jump buffering", "input queue", "buffer window"],
    category: "ux-flow",
    tags: ["game feel", "timing", "forgiveness"],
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
    status: "draft",
  },
  "spatial-flow": {
    id: "spatial-flow",
    name: "Spatial Flow",
    aliases: ["spatial navigation", "depth navigation"],
    category: "ux-flow",
    tags: ["navigation", "depth", "mobile"],
    meaning:
      "Navigation that keeps people oriented by moving screens through consistent space. Forward pushes the current layer back, going back reverses it.",
    useWhen: ["Drill-down flows, mobile and spatial computing apps"],
    avoidWhen: ["Frequent switches between peers, like tabs"],
    related: ["spring-physics", "easing-curve", "affordance"],
    prompt: {
      phrase: "spatial flow",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "css-svg", module: "spatial" },
    status: "reviewed",
  },
  sandbox: {
    id: "sandbox",
    name: "Sandbox",
    aliases: ["playground", "test mode", "staging copy"],
    category: "ux-flow",
    tags: ["preview", "safety", "undo"],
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
    aliases: ["parallax scrolling", "depth layers", "multiplane"],
    category: "motion",
    tags: ["motion", "depth", "layers"],
    meaning:
      "Layers that are meant to be near move further than layers that are far when the view moves. The difference in speed is what the eye reads as depth.",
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
    status: "draft",
  },
  shader: {
    id: "shader",
    name: "Shader",
    aliases: ["shader program", "GPU program"],
    category: "shaders",
    tags: ["glsl", "hlsl", "vertex shader", "fragment shader", "opengl", "3d"],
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
    aliases: ["rim light", "fresnel"],
    category: "shaders",
    tags: ["glsl", "rim", "glass"],
    meaning:
      "Surfaces look brighter or more reflective at glancing angles. It drives rim light, glass edges and holographic glows.",
    useWhen: ["Rim glows, glass, water, force fields"],
    avoidWhen: ["Flat 2D UI with no surface normals"],
    related: ["pbr-material", "dithering", "glassmorphism"],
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
    aliases: ["Bayer dither", "ordered dither"],
    category: "shaders",
    tags: ["palette", "retro", "banding"],
    meaning:
      "Trade color depth for a pattern of dots so a small palette reads as a smooth gradient. Ordered Bayer dithering gives the retro look.",
    useWhen: ["Retro looks, fixing banding, e-ink style"],
    avoidWhen: ["Photographic realism, tiny text"],
    related: ["fresnel-shader", "low-poly", "isometric"],
    prompt: {
      phrase: "ordered Bayer dithering",
      pairsWith: ["low-poly", "isometric"],
    },
    demo: { renderer: "glsl-shader", module: "dither" },
    status: "reviewed",
  },
  "pbr-material": {
    id: "pbr-material",
    name: "PBR Material",
    aliases: ["physically based rendering", "metalness roughness"],
    category: "shaders",
    tags: ["3d", "material", "lighting"],
    meaning:
      "Physically based rendering describes a surface by measurable properties like base color, roughness and metalness, so it looks right under any light.",
    useWhen: ["Product views and realistic assets"],
    avoidWhen: ["Toon or flat stylized shading"],
    related: ["fresnel-shader", "low-poly", "skeuomorphism"],
    prompt: {
      phrase: "PBR material",
      pairsWith: ["fresnel-shader", "cubemap-skybox"],
    },
    demo: { renderer: "r3f-3d", module: "pbr" },
    status: "reviewed",
  },
  "fbm-terrain": {
    id: "fbm-terrain",
    name: "fBm Terrain (Fractal Brownian Motion)",
    aliases: ["fbm", "fractal noise", "value noise terrain"],
    category: "shaders",
    tags: ["glsl", "noise", "terrain"],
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
    aliases: ["AO", "SSAO", "baked AO"],
    category: "shaders",
    tags: ["lighting", "3d", "depth"],
    meaning:
      "Darkens creases, corners and contact points, because nearby surfaces block part of the surrounding light there. It is what makes an object sit on the ground instead of floating above it.",
    useWhen: ["Objects look like they float above the ground", "A scene lit by soft sky light needs depth"],
    avoidWhen: [
      "Direct light and its shadows already carry the scene",
      "It is turned up until every edge has a dirty halo",
    ],
    related: ["pbr-material", "phong-attenuation", "low-poly"],
    prompt: {
      phrase: "add ambient occlusion",
      pairsWith: ["pbr-material", "phong-attenuation"],
    },
    demo: { renderer: "r3f-3d", module: "ao" },
    status: "draft",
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
    related: ["phong-attenuation", "fresnel-shader", "fbm-terrain"],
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
    aliases: ["phong", "distance falloff"],
    category: "shaders",
    tags: ["glsl", "lighting", "point light"],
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
    related: ["pbr-material", "toon-cel-shading", "fresnel-shader"],
    prompt: {
      phrase: "Phong fragment shader with attenuation",
      pairsWith: ["pbr-material", "toon-cel-shading"],
    },
    demo: { renderer: "glsl-shader", module: "phong" },
    status: "reviewed",
  },
  "cubemap-skybox": {
    id: "cubemap-skybox",
    name: "Cubemap Skybox",
    aliases: ["skybox", "samplerCube"],
    category: "shaders",
    tags: ["glsl", "environment", "cubemap"],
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
    aliases: ["gradient mesh", "aurora gradient", "blurred blobs"],
    category: "visual-styles",
    tags: ["style", "color", "background"],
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
    status: "draft",
  },
  glassmorphism: {
    id: "glassmorphism",
    name: "Glassmorphism",
    aliases: ["frosted glass", "backdrop blur"],
    category: "visual-styles",
    tags: ["blur", "overlay", "translucent"],
    meaning:
      "Frosted translucent panels that blur what sits behind them, with a thin light border. Depth comes from blur, not heavy shadow.",
    useWhen: ["Overlays and cards over rich imagery"],
    avoidWhen: ["Dense text or busy backdrops where contrast fails"],
    related: ["bento-grid", "fresnel-shader", "skeuomorphism"],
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
    related: ["glassmorphism", "skeuomorphism", "affordance"],
    prompt: {
      phrase: "use neumorphism",
      pairsWith: ["skeuomorphism", "affordance"],
    },
    demo: { renderer: "css-svg", module: "neumorph" },
    status: "draft",
  },
  skeuomorphism: {
    id: "skeuomorphism",
    name: "Skeuomorphism",
    aliases: ["skeuo", "physical controls"],
    category: "visual-styles",
    tags: ["texture", "knobs", "tactile"],
    meaning:
      "Digital controls that imitate real objects with texture, highlights and shadows.",
    useWhen: ["Audio tools, knobs, switches, moments of delight"],
    avoidWhen: ["Dense productivity UI where chrome competes with content"],
    related: ["affordance", "glassmorphism", "pbr-material"],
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
    aliases: ["neubrutalism", "brutalist UI"],
    category: "visual-styles",
    tags: ["style", "bold", "outline"],
    meaning:
      "Thick black outlines, flat loud colors and hard shadows with no blur. It looks drawn on purpose and a little raw, the opposite of soft, polished UI.",
    useWhen: ["A brand wants to look bold, playful or handmade", "Buttons must read as buttons at a glance"],
    avoidWhen: [
      "The product has to feel calm, formal or premium",
      "Dense data screens, where a heavy border on everything turns into noise",
    ],
    related: ["skeuomorphism", "glassmorphism", "affordance", "visual-hierarchy"],
    prompt: {
      phrase: "use neo-brutalism",
      pairsWith: ["affordance", "visual-hierarchy"],
    },
    demo: { renderer: "css-svg", module: "brutal" },
    status: "draft",
  },
  isometric: {
    id: "isometric",
    name: "Isometric",
    aliases: ["iso", "axonometric"],
    category: "art-styles",
    tags: ["projection", "games", "diagrams"],
    meaning:
      "Isometric projection shows 3D objects with an orthographic camera and 30 degree axes, so parallel lines stay parallel and size does not change with distance. Common in games and diagrams.",
    useWhen: ["Diagrams, game scenes, feature illustrations"],
    avoidWhen: ["Real depth or perspective matters"],
    related: ["low-poly", "bento-grid", "spatial-flow"],
    prompt: {
      phrase: "isometric projection",
      pairsWith: ["low-poly", "bento-grid"],
    },
    demo: { renderer: "r3f-3d", module: "iso" },
    status: "reviewed",
  },
  "low-poly": {
    id: "low-poly",
    name: "Low Poly",
    aliases: ["lowpoly", "faceted"],
    category: "art-styles",
    tags: ["triangles", "flat shading", "stylized"],
    meaning:
      "Illustration or 3D built from a small number of flat shaded triangles.",
    useWhen: ["Stylized scenes and hero backgrounds"],
    avoidWhen: ["Faces, fine detail, text"],
    related: ["isometric", "dithering", "pbr-material"],
    prompt: {
      phrase: "low poly style",
      pairsWith: ["isometric", "dithering"],
    },
    demo: { renderer: "r3f-3d", module: "lowpoly" },
    status: "reviewed",
  },
  "spring-physics": {
    id: "spring-physics",
    name: "Spring Physics",
    aliases: ["spring", "stiffness damping"],
    category: "motion",
    tags: ["animation", "gesture", "interruptible"],
    meaning:
      "Animation driven by a simulated spring, set by stiffness and damping instead of a fixed duration. It stays interruptible and feels natural.",
    useWhen: ["Gestures, drag release, layout changes"],
    avoidWhen: ["Strict timing, like synced video or loaders"],
    related: ["easing-curve", "coyote-time", "spatial-flow"],
    prompt: {
      phrase: "animate with a spring",
      pairsWith: ["easing-curve", "coyote-time"],
    },
    demo: { renderer: "css-svg", module: "spring" },
    status: "reviewed",
  },
  "easing-curve": {
    id: "easing-curve",
    name: "Easing Curve",
    aliases: ["easing", "cubic-bezier"],
    category: "motion",
    tags: ["animation", "timing", "bezier"],
    meaning:
      "A curve that describes how an animation's speed changes over time. Ease-out starts fast and settles, which suits things entering.",
    useWhen: ["Fixed duration transitions"],
    avoidWhen: ["Drags that should follow the finger, use a spring"],
    related: ["spring-physics", "coyote-time", "spatial-flow"],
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
    aliases: ["squash & stretch", "elastic deformation"],
    category: "motion",
    tags: ["motion", "animation principle", "weight"],
    meaning:
      "A moving shape stretches along its path when it is fast and squashes flat when it hits something, which makes it feel soft and alive instead of stiff. Its volume stays the same, so it still reads as one object.",
    useWhen: ["Characters, mascots and playful UI that should feel alive", "A bounce or an impact needs weight"],
    avoidWhen: [
      "The thing is meant to be hard: a bowling ball, a card, a window",
      "Serious or dense interfaces, where wobbling controls distract",
    ],
    related: ["spring-physics", "easing-curve", "affordance"],
    prompt: {
      phrase: "add squash and stretch",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "css-svg", module: "squash" },
    status: "draft",
  },
};

function defaultPrompt(id: SpecimenId): string {
  const definition: Sandbox = sandboxes[id];
  return promptText(renderPrompt(definition, initialValues(definition.params)));
}

export const registry: Record<string, TermEntry> = Object.fromEntries(
  specimenOrder.map((id) => [
    id,
    { ...terms[id], prompt: { ...terms[id].prompt, fullPrompt: defaultPrompt(id) } },
  ]),
);
