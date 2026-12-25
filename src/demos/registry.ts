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
  wireframe: () => import("@/demos/WireframeDemo"),
  hierarchy: () => import("@/demos/HierarchyDemo"),
  typescale: () => import("@/demos/TypeScaleDemo"),
  bento: () => import("@/demos/BentoDemo"),
  skeleton: () => import("@/demos/SkeletonDemo"),
  ninepatch: () => import("@/demos/NinePatchDemo"),
  rice: () => import("@/demos/RiceDemo"),
  emptystate: () => import("@/demos/EmptyStateDemo"),
  affordance: () => import("@/demos/AffordanceDemo"),
  disclosure: () => import("@/demos/DisclosureDemo"),
  coyote: () => import("@/demos/CoyoteDemo"),
  inputbuffer: () => import("@/demos/InputBufferDemo"),
  hitstop: () => import("@/demos/HitstopDemo"),
  "hitstop-drawing": illustration(() => import("@/illustrations/hitstop.html?raw")),
  scent: () => import("@/demos/ScentDemo"),
  "scent-drawing": illustration(() => import("@/illustrations/information-scent.html?raw")),
  degradation: () => import("@/demos/DegradationDemo"),
  "degradation-drawing": illustration(() => import("@/illustrations/graceful-degradation.html?raw")),
  latency: () => import("@/demos/LatencyDemo"),
  "latency-drawing": illustration(() => import("@/illustrations/perceived-latency.html?raw")),
  spatial: () => import("@/demos/SpatialDemo"),
  optimistic: () => import("@/demos/OptimisticDemo"),
  sandbox: () => import("@/demos/SandboxDemo"),
  parallax: () => import("@/demos/ParallaxDemo"),
  "impact-frame": () => import("@/demos/ImpactFrameDemo"),
  "impact-frame-drawing": illustration(() => import("@/illustrations/impact-frame.html?raw")),
  shader: () => import("@/demos/ShaderDemo"),
  fresnel: () => import("@/demos/FresnelDemo"),
  dither: () => import("@/demos/DitherDemo"),
  halftone: () => import("@/demos/HalftoneDemo"),
  pbr: () => import("@/demos/PbrDemo"),
  normalmap: () => import("@/demos/NormalMapDemo"),
  fbm: () => import("@/demos/FbmDemo"),
  ao: () => import("@/demos/AoDemo"),
  toon: () => import("@/demos/ToonDemo"),
  phong: () => import("@/demos/PhongDemo"),
  bloom: () => import("@/demos/BloomDemo"),
  skybox: () => import("@/demos/SkyboxDemo"),
  meshgradient: () => import("@/demos/MeshGradientDemo"),
  specocc: () => import("@/demos/SpecularOcclusionDemo"),
  glass: () => import("@/demos/GlassDemo"),
  neumorph: () => import("@/demos/NeumorphDemo"),
  skeuo: () => import("@/demos/SkeuoDemo"),
  brutal: () => import("@/demos/BrutalDemo"),
  iso: () => import("@/demos/IsoDemo"),
  pixelart: () => import("@/demos/PixelArtDemo"),
  lowpoly: () => import("@/demos/LowPolyDemo"),
  voxel: () => import("@/demos/VoxelDemo"),
  spring: () => import("@/demos/SpringDemo"),
  stagger: () => import("@/demos/StaggerDemo"),
  easing: () => import("@/demos/EasingDemo"),
  squash: () => import("@/demos/SquashDemo"),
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
