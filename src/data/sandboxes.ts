import type { SpecimenId } from "@/data/terms";
import type { Sandbox } from "@/lib/params";
import { settings as affordance } from "@/terms/affordance/sandbox";
import { settings as ambientOcclusion } from "@/terms/ambient-occlusion/sandbox";
import { settings as bentoGrid } from "@/terms/bento-grid/sandbox";
import { settings as bloom } from "@/terms/bloom/sandbox";
import { settings as coyoteTime } from "@/terms/coyote-time/sandbox";
import { settings as cubemapSkybox } from "@/terms/cubemap-skybox/sandbox";
import { settings as dithering } from "@/terms/dithering/sandbox";
import { settings as easingCurve } from "@/terms/easing-curve/sandbox";
import { settings as emptyState } from "@/terms/empty-state/sandbox";
import { settings as fbmTerrain } from "@/terms/fbm-terrain/sandbox";
import { settings as fresnelShader } from "@/terms/fresnel-shader/sandbox";
import { settings as glassmorphism } from "@/terms/glassmorphism/sandbox";
import { settings as gracefulDegradation } from "@/terms/graceful-degradation/sandbox";
import { settings as halftone } from "@/terms/halftone/sandbox";
import { settings as hitstop } from "@/terms/hitstop/sandbox";
import { settings as impactFrame } from "@/terms/impact-frame/sandbox";
import { settings as informationScent } from "@/terms/information-scent/sandbox";
import { settings as inputBuffering } from "@/terms/input-buffering/sandbox";
import { settings as isometric } from "@/terms/isometric/sandbox";
import { settings as lowPoly } from "@/terms/low-poly/sandbox";
import { settings as meshGradient } from "@/terms/mesh-gradient/sandbox";
import { settings as neoBrutalism } from "@/terms/neo-brutalism/sandbox";
import { settings as neumorphism } from "@/terms/neumorphism/sandbox";
import { settings as ninePatch } from "@/terms/nine-patch/sandbox";
import { settings as normalMapping } from "@/terms/normal-mapping/sandbox";
import { settings as optimisticUi } from "@/terms/optimistic-ui/sandbox";
import { settings as parallax } from "@/terms/parallax/sandbox";
import { settings as pbrMaterial } from "@/terms/pbr-material/sandbox";
import { settings as perceivedLatency } from "@/terms/perceived-latency/sandbox";
import { settings as phongAttenuation } from "@/terms/phong-attenuation/sandbox";
import { settings as pixelArt } from "@/terms/pixel-art/sandbox";
import { settings as progressiveDisclosure } from "@/terms/progressive-disclosure/sandbox";
import { settings as riceTheDesign } from "@/terms/rice-the-design/sandbox";
import { settings as sandbox } from "@/terms/sandbox/sandbox";
import { settings as shader } from "@/terms/shader/sandbox";
import { settings as skeletonScreen } from "@/terms/skeleton-screen/sandbox";
import { settings as skeuomorphism } from "@/terms/skeuomorphism/sandbox";
import { settings as spatialFlow } from "@/terms/spatial-flow/sandbox";
import { settings as specularOcclusion } from "@/terms/specular-occlusion/sandbox";
import { settings as springPhysics } from "@/terms/spring-physics/sandbox";
import { settings as squashAndStretch } from "@/terms/squash-and-stretch/sandbox";
import { settings as stagger } from "@/terms/stagger/sandbox";
import { settings as toonCelShading } from "@/terms/toon-cel-shading/sandbox";
import { settings as typeScale } from "@/terms/type-scale/sandbox";
import { settings as visualHierarchy } from "@/terms/visual-hierarchy/sandbox";
import { settings as voxel } from "@/terms/voxel/sandbox";
import { settings as wireframe } from "@/terms/wireframe/sandbox";

// One entry per term. Its settings draw the panel, drive the demo and fill in the prompt, so the
// three can't disagree. Wrap every value that follows a setting in ${...}.
export const sandboxes = {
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
} satisfies Record<SpecimenId, Sandbox>;

export type SandboxId = keyof typeof sandboxes;
