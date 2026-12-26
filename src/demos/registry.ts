import { createElement, lazy, type ComponentType, type LazyExoticComponent } from "react";

type DemoFile = () => Promise<{ default: ComponentType }>;

// An illustration is a web page of its own, which the app shows in a frame.
const illustration = (file: () => Promise<{ default: string }>): DemoFile => async () => {
  const [{ default: page }, { IllustrationFrame }] = await Promise.all([
    file(),
    import("@/components/IllustrationFrame"),
  ]);
  return { default: () => createElement(IllustrationFrame, { page }) };
};

export const demoModules: Record<string, DemoFile> = {
  wireframe: () => import("@/terms/wireframe/Demo"),
  hierarchy: () => import("@/terms/visual-hierarchy/Demo"),
  typescale: () => import("@/terms/type-scale/Demo"),
  bento: () => import("@/terms/bento-grid/Demo"),
  skeleton: () => import("@/terms/skeleton-screen/Demo"),
  ninepatch: () => import("@/terms/nine-patch/Demo"),
  rice: () => import("@/terms/rice-the-design/Demo"),
  emptystate: () => import("@/terms/empty-state/Demo"),
  affordance: () => import("@/terms/affordance/Demo"),
  disclosure: () => import("@/terms/progressive-disclosure/Demo"),
  coyote: () => import("@/terms/coyote-time/Demo"),
  inputbuffer: () => import("@/terms/input-buffering/Demo"),
  hitstop: () => import("@/terms/hitstop/Demo"),
  "hitstop-drawing": illustration(() => import("@/terms/hitstop/illustration.html?raw")),
  scent: () => import("@/terms/information-scent/Demo"),
  "scent-drawing": illustration(() => import("@/terms/information-scent/illustration.html?raw")),
  degradation: () => import("@/terms/graceful-degradation/Demo"),
  "degradation-drawing": illustration(() => import("@/terms/graceful-degradation/illustration.html?raw")),
  latency: () => import("@/terms/perceived-latency/Demo"),
  "latency-drawing": illustration(() => import("@/terms/perceived-latency/illustration.html?raw")),
  spatial: () => import("@/terms/spatial-flow/Demo"),
  optimistic: () => import("@/terms/optimistic-ui/Demo"),
  sandbox: () => import("@/terms/sandbox/Demo"),
  parallax: () => import("@/terms/parallax/Demo"),
  "impact-frame": () => import("@/terms/impact-frame/Demo"),
  "impact-frame-drawing": illustration(() => import("@/terms/impact-frame/illustration.html?raw")),
  shader: () => import("@/terms/shader/Demo"),
  fresnel: () => import("@/terms/fresnel-shader/Demo"),
  dither: () => import("@/terms/dithering/Demo"),
  halftone: () => import("@/terms/halftone/Demo"),
  pbr: () => import("@/terms/pbr-material/Demo"),
  normalmap: () => import("@/terms/normal-mapping/Demo"),
  fbm: () => import("@/terms/fbm-terrain/Demo"),
  ao: () => import("@/terms/ambient-occlusion/Demo"),
  toon: () => import("@/terms/toon-cel-shading/Demo"),
  phong: () => import("@/terms/phong-attenuation/Demo"),
  bloom: () => import("@/terms/bloom/Demo"),
  skybox: () => import("@/terms/cubemap-skybox/Demo"),
  meshgradient: () => import("@/terms/mesh-gradient/Demo"),
  specocc: () => import("@/terms/specular-occlusion/Demo"),
  glass: () => import("@/terms/glassmorphism/Demo"),
  neumorph: () => import("@/terms/neumorphism/Demo"),
  skeuo: () => import("@/terms/skeuomorphism/Demo"),
  brutal: () => import("@/terms/neo-brutalism/Demo"),
  iso: () => import("@/terms/isometric/Demo"),
  pixelart: () => import("@/terms/pixel-art/Demo"),
  lowpoly: () => import("@/terms/low-poly/Demo"),
  voxel: () => import("@/terms/voxel/Demo"),
  spring: () => import("@/terms/spring-physics/Demo"),
  stagger: () => import("@/terms/stagger/Demo"),
  easing: () => import("@/terms/easing-curve/Demo"),
  squash: () => import("@/terms/squash-and-stretch/Demo"),
};

// A demo whose code did not arrive. Another try can fix that, which a crash cannot promise.
export class DemoLoadError extends Error {}

interface Loaded {
  demo: LazyExoticComponent<ComponentType>;
  attempt: string;
  failed: boolean;
}

const demos = new Map<string, Loaded>();
let attempts = 0;

// One for each try at showing a demo.
export const nextAttempt = () => ++attempts;

// React keeps a failed import for good. So a demo that did not load is asked for again, once for
// every new attempt, and never because its page happened to be drawn again.
export function demoFor(module: string, attempt: string) {
  const known = demos.get(module);
  if (known && !(known.failed && known.attempt !== attempt)) return known.demo;
  const entry: Loaded = {
    attempt,
    failed: false,
    demo: lazy(() =>
      demoModules[module]().catch((cause: unknown) => {
        entry.failed = true;
        throw new DemoLoadError(cause instanceof Error ? cause.message : String(cause), { cause });
      }),
    ),
  };
  demos.set(module, entry);
  return entry.demo;
}
