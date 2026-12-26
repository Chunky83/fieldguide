import type { SpecimenId } from "@/data/terms";
import { sources as affordance } from "@/terms/affordance/sources";
import { sources as ambientOcclusion } from "@/terms/ambient-occlusion/sources";
import { sources as bentoGrid } from "@/terms/bento-grid/sources";
import { sources as bloom } from "@/terms/bloom/sources";
import { sources as coyoteTime } from "@/terms/coyote-time/sources";
import { sources as cubemapSkybox } from "@/terms/cubemap-skybox/sources";
import { sources as dithering } from "@/terms/dithering/sources";
import { sources as easingCurve } from "@/terms/easing-curve/sources";
import { sources as emptyState } from "@/terms/empty-state/sources";
import { sources as fbmTerrain } from "@/terms/fbm-terrain/sources";
import { sources as fresnelShader } from "@/terms/fresnel-shader/sources";
import { sources as glassmorphism } from "@/terms/glassmorphism/sources";
import { sources as gracefulDegradation } from "@/terms/graceful-degradation/sources";
import { sources as halftone } from "@/terms/halftone/sources";
import { sources as hitstop } from "@/terms/hitstop/sources";
import { sources as impactFrame } from "@/terms/impact-frame/sources";
import { sources as informationScent } from "@/terms/information-scent/sources";
import { sources as inputBuffering } from "@/terms/input-buffering/sources";
import { sources as isometric } from "@/terms/isometric/sources";
import { sources as lowPoly } from "@/terms/low-poly/sources";
import { sources as meshGradient } from "@/terms/mesh-gradient/sources";
import { sources as neoBrutalism } from "@/terms/neo-brutalism/sources";
import { sources as neumorphism } from "@/terms/neumorphism/sources";
import { sources as ninePatch } from "@/terms/nine-patch/sources";
import { sources as normalMapping } from "@/terms/normal-mapping/sources";
import { sources as optimisticUi } from "@/terms/optimistic-ui/sources";
import { sources as parallax } from "@/terms/parallax/sources";
import { sources as pbrMaterial } from "@/terms/pbr-material/sources";
import { sources as perceivedLatency } from "@/terms/perceived-latency/sources";
import { sources as phongAttenuation } from "@/terms/phong-attenuation/sources";
import { sources as pixelArt } from "@/terms/pixel-art/sources";
import { sources as progressiveDisclosure } from "@/terms/progressive-disclosure/sources";
import { sources as riceTheDesign } from "@/terms/rice-the-design/sources";
import { sources as sandbox } from "@/terms/sandbox/sources";
import { sources as shader } from "@/terms/shader/sources";
import { sources as skeletonScreen } from "@/terms/skeleton-screen/sources";
import { sources as skeuomorphism } from "@/terms/skeuomorphism/sources";
import { sources as spatialFlow } from "@/terms/spatial-flow/sources";
import { sources as specularOcclusion } from "@/terms/specular-occlusion/sources";
import { sources as springPhysics } from "@/terms/spring-physics/sources";
import { sources as squashAndStretch } from "@/terms/squash-and-stretch/sources";
import { sources as stagger } from "@/terms/stagger/sources";
import { sources as toonCelShading } from "@/terms/toon-cel-shading/sources";
import { sources as typeScale } from "@/terms/type-scale/sources";
import { sources as visualHierarchy } from "@/terms/visual-hierarchy/sources";
import { sources as voxel } from "@/terms/voxel/sources";
import { sources as wireframe } from "@/terms/wireframe/sources";
import type { Source } from "@/types/fieldguide";

// The sources of a term are in its folder. Only those files may hold a web address: each is a link for
// the reader, and nothing loads it.
export const sources: Record<SpecimenId, Source[]> = {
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
