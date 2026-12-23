import type { TermEntry } from "@/types/fieldguide";

const stress = {
  label: "Chunky83/stress",
  url: "https://github.com/Chunky83/stress",
};

export const specimenOrder = [
  "wireframe",
  "visual-hierarchy",
  "bento-grid",
  "nine-patch",
  "rice-the-design",
  "affordance",
  "coyote-time",
  "spatial-flow",
  "fresnel-shader",
  "dithering",
  "pbr-material",
  "fbm-terrain",
  "toon-cel-shading",
  "phong-attenuation",
  "cubemap-skybox",
  "glassmorphism",
  "skeuomorphism",
  "isometric",
  "low-poly",
  "spring-physics",
  "easing-curve",
] as const;

export type SpecimenId = (typeof specimenOrder)[number];

export const registry: Record<string, TermEntry> = {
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
      phrase: "mid-fidelity wireframe",
      fullPrompt:
        "Create a mid-fidelity wireframe of the dashboard: grayscale, real labels, no color, with annotations marking the primary action and the content hierarchy.",
      pairsWith: ["visual-hierarchy", "bento-grid"],
    },
    demo: {
      renderer: "css-svg",
      module: "wireframe",
      controls: [],
    },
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
      fullPrompt:
        "Strengthen the visual hierarchy: one dominant headline, a clear secondary tier, muted metadata and a single high-contrast primary action. It should pass the squint test.",
      pairsWith: ["wireframe", "affordance"],
    },
    demo: {
      renderer: "css-svg",
      module: "hierarchy",
      controls: [
        {
          key: "scale",
          label: "Size contrast",
          min: 1,
          max: 2.4,
          step: 0.1,
          initial: 1.6,
          unit: "x",
        },
        {
          key: "weight",
          label: "Headline weight",
          min: 400,
          max: 700,
          step: 100,
          initial: 600,
        },
      ],
    },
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
      fullPrompt:
        "Lay the features out as a bento grid: 4 columns, mixed 1x1, 2x1 and 2x2 tiles, 12px gaps, one hero tile and consistent corner radii.",
      pairsWith: ["visual-hierarchy", "glassmorphism"],
    },
    demo: { renderer: "css-svg", module: "bento", controls: [] },
    status: "reviewed",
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
      fullPrompt:
        "Build this panel as a nine-patch: fixed 12px corners, stretchable edges and center, so it resizes without warping its border.",
      modelHints: ["Ask for border-image-slice or a 9-slice sprite"],
      pairsWith: ["bento-grid", "skeuomorphism"],
    },
    fromPost: true,
    demo: {
      renderer: "css-svg",
      module: "ninepatch",
      controls: [
        {
          key: "width",
          label: "Panel width",
          min: 100,
          max: 290,
          step: 2,
          initial: 240,
          unit: "px",
        },
        {
          key: "height",
          label: "Panel height",
          min: 44,
          max: 96,
          step: 2,
          initial: 48,
          unit: "px",
        },
      ],
    },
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
      fullPrompt:
        "Rice the terminal UI: a cohesive six color palette, rounded box-drawing borders, a segmented status line and subtle accents instead of default ANSI colors.",
      pairsWith: ["visual-hierarchy", "nine-patch"],
    },
    fromPost: true,
    demo: { renderer: "css-svg", module: "rice", controls: [] },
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
      fullPrompt:
        "Separate affordance from signifiers. Keep the real affordances: the control can be clicked, dragged or edited. Add clear signifiers so those actions are discoverable: border, shadow, hover lift, pointer cursor, icon and focus ring.",
      pairsWith: ["visual-hierarchy", "skeuomorphism"],
    },
    demo: { renderer: "css-svg", module: "affordance", controls: [] },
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
      fullPrompt:
        "Add coyote time: keep accepting the action for 120ms after the user leaves the valid zone, so near misses still register.",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    fromPost: true,
    demo: {
      renderer: "canvas-2d",
      module: "coyote",
      controls: [
        {
          key: "grace",
          label: "Grace window",
          min: 0,
          max: 250,
          step: 10,
          initial: 120,
          unit: "ms",
        },
      ],
    },
    status: "reviewed",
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
      fullPrompt:
        "Use spatial flow: Browse, Detail and Edit sit on layers in depth. Forward pushes the current layer back and scales it down, back reverses it. Keep direction consistent.",
      pairsWith: ["spring-physics", "easing-curve"],
    },
    demo: { renderer: "css-svg", module: "spatial", controls: [] },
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
      fullPrompt:
        "Add a Fresnel rim effect: pow(1.0 - dot(normal, viewDir), 3.0) mixed into the emissive color, with a power uniform I can tweak.",
      modelHints: ["Say pow(1.0 - dot(n, v), p) for GLSL"],
      pairsWith: ["pbr-material", "glassmorphism"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "fresnel",
      controls: [
        {
          key: "power",
          label: "Fresnel power",
          min: 0.5,
          max: 8,
          step: 0.1,
          initial: 3,
        },
      ],
    },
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
      fullPrompt:
        "Apply ordered Bayer 4x4 dithering to the final color with 4 levels per channel, scaled with nearest neighbor so pixels stay crisp.",
      pairsWith: ["low-poly", "isometric"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "dither",
      controls: [
        {
          key: "levels",
          label: "Levels",
          min: 2,
          max: 8,
          step: 1,
          initial: 4,
        },
      ],
    },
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
      fullPrompt:
        "Use a PBR material: base color #2563eb, roughness 0.35, metalness 0.9, lit by an HDRI environment map.",
      pairsWith: ["fresnel-shader", "cubemap-skybox"],
    },
    demo: {
      renderer: "r3f-3d",
      module: "pbr",
      controls: [
        {
          key: "roughness",
          label: "Roughness",
          min: 0,
          max: 1,
          step: 0.01,
          initial: 0.35,
        },
        {
          key: "metalness",
          label: "Metalness",
          min: 0,
          max: 1,
          step: 0.01,
          initial: 0.9,
        },
      ],
    },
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
      fullPrompt:
        "Write a GLSL 410 fBm terrain shader: 6 octaves of 2D value noise with Hermite smoothing f*f*(3.0-2.0*f), displace vertices by the height, compute normals from finite differences of the height field, and color by six biome bands from deep water to snow.",
      pairsWith: ["phong-attenuation", "toon-cel-shading"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "fbm",
      controls: [
        { key: "octaves", label: "Octaves", min: 1, max: 6, step: 1, initial: 6 },
        {
          key: "scale",
          label: "Frequency / scale",
          min: 0.008,
          max: 0.06,
          step: 0.001,
          initial: 0.02,
        },
        {
          key: "heightScale",
          label: "Height scale",
          min: 4,
          max: 48,
          step: 1,
          initial: 30,
        },
      ],
    },
    source: stress,
    status: "reviewed",
  },
  "toon-cel-shading": {
    id: "toon-cel-shading",
    name: "Toon / Cel Shading",
    aliases: ["cel shading", "toon shader"],
    category: "shaders",
    tags: ["glsl", "stylized", "bands"],
    meaning:
      "Quantize the lighting into a few flat bands so a 3D surface reads like a cartoon cel. The shader steps the diffuse light into numLayers bands, adds a stepped specular highlight and a Fresnel-style rim light from 1 - dot(V, N), then applies gamma correction.",
    useWhen: ["Stylized games and cel animation looks"],
    avoidWhen: ["Realistic lighting", "Subtle smooth gradients"],
    related: ["phong-attenuation", "fresnel-shader", "fbm-terrain"],
    prompt: {
      phrase: "toon shader in GLSL 410",
      fullPrompt:
        "Write a toon shader in GLSL 410: quantize the diffuse term with getSteppedLight(ndl, numLayers), add a stepped specular highlight, add a rim light where 1.0 - dot(V, N) passes a threshold, then apply gamma correction.",
      pairsWith: ["fresnel-shader", "phong-attenuation"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "toon",
      controls: [
        {
          key: "numLayers",
          label: "numLayers",
          min: 2,
          max: 6,
          step: 1,
          initial: 3,
        },
        {
          key: "rimThreshold",
          label: "Rim threshold",
          min: 0.3,
          max: 0.95,
          step: 0.01,
          initial: 0.7,
        },
        {
          key: "lightAngle",
          label: "Light angle",
          min: 0,
          max: 360,
          step: 1,
          initial: 40,
          unit: "deg",
        },
      ],
    },
    source: stress,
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
      fullPrompt:
        "Write a Phong fragment shader: ambient + diffuse + specular, all multiplied by attenuation 1.0 / (constant + linear * d + quadratic * d * d), with a shininess uniform and a point light position uniform.",
      pairsWith: ["pbr-material", "toon-cel-shading"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "phong",
      controls: [
        {
          key: "distance",
          label: "Light distance",
          min: 1.5,
          max: 12,
          step: 0.1,
          initial: 4,
        },
        {
          key: "constant",
          label: "Constant",
          min: 0.1,
          max: 2,
          step: 0.05,
          initial: 1,
        },
        {
          key: "linear",
          label: "Linear",
          min: 0,
          max: 0.4,
          step: 0.01,
          initial: 0.09,
        },
        {
          key: "quadratic",
          label: "Quadratic",
          min: 0,
          max: 0.2,
          step: 0.001,
          initial: 0.032,
        },
      ],
    },
    source: stress,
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
      fullPrompt:
        "Render a cubemap skybox: load six face images into a samplerCube, draw a unit cube around the camera, and sample the cubemap with the view direction in the fragment shader.",
      modelHints: ["Use gl_Position = pos.xyww so the sky sits at the far plane"],
      pairsWith: ["pbr-material", "fresnel-shader"],
    },
    demo: {
      renderer: "glsl-shader",
      module: "skybox",
      controls: [
        {
          key: "fov",
          label: "FOV",
          min: 30,
          max: 90,
          step: 1,
          initial: 60,
          unit: "deg",
        },
      ],
    },
    source: stress,
    status: "reviewed",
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
      fullPrompt:
        "Use glassmorphism: 16px backdrop blur, a 12 percent white fill, 1px light border and a soft shadow over a vivid gradient. Keep text contrast at least 4.5 to 1.",
      pairsWith: ["bento-grid", "fresnel-shader"],
    },
    demo: {
      renderer: "css-svg",
      module: "glass",
      controls: [
        {
          key: "blur",
          label: "Backdrop blur",
          min: 0,
          max: 28,
          step: 1,
          initial: 16,
          unit: "px",
        },
      ],
    },
    status: "reviewed",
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
      fullPrompt:
        "Style the controls as skeuomorphic: beveled gradient, inner highlight, soft drop shadow and a physical pressed state.",
      pairsWith: ["affordance", "pbr-material"],
    },
    demo: { renderer: "css-svg", module: "skeuo", controls: [] },
    status: "reviewed",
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
      fullPrompt:
        "Illustrate in isometric projection: 30 degree axes, no perspective, flat colors with three tones per cube and a soft ground shadow.",
      pairsWith: ["low-poly", "bento-grid"],
    },
    demo: {
      renderer: "r3f-3d",
      module: "iso",
      controls: [
        {
          key: "height",
          label: "Height scale",
          min: 0.5,
          max: 2,
          step: 0.1,
          initial: 1,
          unit: "x",
        },
      ],
    },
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
      fullPrompt:
        "Render in a low poly style: faceted triangles, flat shading, a limited gradient palette and no textures.",
      pairsWith: ["isometric", "dithering"],
    },
    demo: {
      renderer: "r3f-3d",
      module: "lowpoly",
      controls: [
        {
          key: "detail",
          label: "Detail",
          min: 0,
          max: 3,
          step: 1,
          initial: 1,
        },
      ],
    },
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
      fullPrompt:
        "Animate with a spring: stiffness 220, damping 22, mass 1. Allow interruption and carry velocity over.",
      pairsWith: ["easing-curve", "coyote-time"],
    },
    demo: {
      renderer: "css-svg",
      module: "spring",
      controls: [
        {
          key: "stiffness",
          label: "Stiffness",
          min: 20,
          max: 400,
          step: 5,
          initial: 180,
        },
        {
          key: "damping",
          label: "Damping",
          min: 2,
          max: 60,
          step: 1,
          initial: 14,
        },
      ],
    },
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
      phrase: "ease-out cubic-bezier",
      fullPrompt:
        "Use an ease-out easing curve, cubic-bezier(0, 0, 0.58, 1), at 200ms for entrances, ease-in at 150ms for exits, and never linear for UI movement.",
      pairsWith: ["spring-physics", "spatial-flow"],
    },
    demo: { renderer: "css-svg", module: "easing", controls: [] },
    status: "reviewed",
  },
};
