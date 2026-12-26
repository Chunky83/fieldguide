import { sandboxes } from "@/data/sandboxes";
import { sources } from "@/data/sources";
import { initialValues, promptText, renderPrompt, type Sandbox } from "@/lib/params";
import { term as affordance } from "@/terms/affordance/term";
import { term as ambientOcclusion } from "@/terms/ambient-occlusion/term";
import { term as bentoGrid } from "@/terms/bento-grid/term";
import { term as bloom } from "@/terms/bloom/term";
import { term as coyoteTime } from "@/terms/coyote-time/term";
import { term as cubemapSkybox } from "@/terms/cubemap-skybox/term";
import { term as dithering } from "@/terms/dithering/term";
import { term as easingCurve } from "@/terms/easing-curve/term";
import { term as emptyState } from "@/terms/empty-state/term";
import { term as fbmTerrain } from "@/terms/fbm-terrain/term";
import { term as fresnelShader } from "@/terms/fresnel-shader/term";
import { term as glassmorphism } from "@/terms/glassmorphism/term";
import { term as gracefulDegradation } from "@/terms/graceful-degradation/term";
import { term as halftone } from "@/terms/halftone/term";
import { term as hitstop } from "@/terms/hitstop/term";
import { term as impactFrame } from "@/terms/impact-frame/term";
import { term as informationScent } from "@/terms/information-scent/term";
import { term as inputBuffering } from "@/terms/input-buffering/term";
import { term as isometric } from "@/terms/isometric/term";
import { term as lowPoly } from "@/terms/low-poly/term";
import { term as meshGradient } from "@/terms/mesh-gradient/term";
import { term as neoBrutalism } from "@/terms/neo-brutalism/term";
import { term as neumorphism } from "@/terms/neumorphism/term";
import { term as ninePatch } from "@/terms/nine-patch/term";
import { term as normalMapping } from "@/terms/normal-mapping/term";
import { term as optimisticUi } from "@/terms/optimistic-ui/term";
import { term as parallax } from "@/terms/parallax/term";
import { term as pbrMaterial } from "@/terms/pbr-material/term";
import { term as perceivedLatency } from "@/terms/perceived-latency/term";
import { term as phongAttenuation } from "@/terms/phong-attenuation/term";
import { term as pixelArt } from "@/terms/pixel-art/term";
import { term as progressiveDisclosure } from "@/terms/progressive-disclosure/term";
import { term as riceTheDesign } from "@/terms/rice-the-design/term";
import { term as sandbox } from "@/terms/sandbox/term";
import { term as shader } from "@/terms/shader/term";
import { term as skeletonScreen } from "@/terms/skeleton-screen/term";
import { term as skeuomorphism } from "@/terms/skeuomorphism/term";
import { term as spatialFlow } from "@/terms/spatial-flow/term";
import { term as specularOcclusion } from "@/terms/specular-occlusion/term";
import { term as springPhysics } from "@/terms/spring-physics/term";
import { term as squashAndStretch } from "@/terms/squash-and-stretch/term";
import { term as stagger } from "@/terms/stagger/term";
import { term as toonCelShading } from "@/terms/toon-cel-shading/term";
import { term as typeScale } from "@/terms/type-scale/term";
import { term as visualHierarchy } from "@/terms/visual-hierarchy/term";
import { term as voxel } from "@/terms/voxel/term";
import { term as wireframe } from "@/terms/wireframe/term";
import type { TermEntry, TermSource } from "@/types/fieldguide";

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

const terms: Record<SpecimenId, TermSource> = {
  wireframe,
  "visual-hierarchy": visualHierarchy,
  "bento-grid": bentoGrid,
  "nine-patch": ninePatch,
  "rice-the-design": riceTheDesign,
  "type-scale": typeScale,
  "skeleton-screen": skeletonScreen,
  "empty-state": emptyState,
  affordance,
  "coyote-time": coyoteTime,
  "spatial-flow": spatialFlow,
  sandbox,
  "input-buffering": inputBuffering,
  "optimistic-ui": optimisticUi,
  "progressive-disclosure": progressiveDisclosure,
  hitstop,
  "information-scent": informationScent,
  "graceful-degradation": gracefulDegradation,
  "perceived-latency": perceivedLatency,
  shader,
  "fresnel-shader": fresnelShader,
  dithering,
  "pbr-material": pbrMaterial,
  "normal-mapping": normalMapping,
  "ambient-occlusion": ambientOcclusion,
  "specular-occlusion": specularOcclusion,
  bloom,
  "fbm-terrain": fbmTerrain,
  "toon-cel-shading": toonCelShading,
  "phong-attenuation": phongAttenuation,
  "cubemap-skybox": cubemapSkybox,
  glassmorphism,
  skeuomorphism,
  neumorphism,
  "neo-brutalism": neoBrutalism,
  "mesh-gradient": meshGradient,
  isometric,
  "low-poly": lowPoly,
  voxel,
  "pixel-art": pixelArt,
  halftone,
  "spring-physics": springPhysics,
  "easing-curve": easingCurve,
  stagger,
  "squash-and-stretch": squashAndStretch,
  parallax,
  "impact-frame": impactFrame,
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
