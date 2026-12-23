import * as THREE from "three";

// Every side fades from `top` to `bottom`, so the edges of the box disappear.
export const SKIES = {
  Day: { top: "#2f7de1", bottom: "#cfe8ff", stars: false },
  Dusk: { top: "#2b2a63", bottom: "#f08a5d", stars: false },
  Night: { top: "#05070f", bottom: "#1b2f5c", stars: true },
} as const;

export type SkyMood = keyof typeof SKIES;

function paintFace(label: string, mood: SkyMood) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const palette = SKIES[mood];
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, label === "-Y" ? palette.bottom : palette.top);
  gradient.addColorStop(1, label === "+Y" ? palette.top : palette.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  if (palette.stars && label !== "-Y") {
    ctx.fillStyle = "#f4f4f5";
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 47) % 256, (i * 91) % 256, 2, 2);
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.strokeRect(8, 8, 240, 240);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "42px JetBrains Mono, ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.save();
  ctx.translate(128, 128);
  // CubeTexture samples these canvases mirrored from inside the box.
  ctx.scale(-1, 1);
  if (label === "+Y" || label === "-Y") ctx.rotate(Math.PI);
  ctx.fillText(label, 0, 0);
  ctx.restore();
  return canvas;
}

export function createProceduralCubemap(mood: SkyMood) {
  const faces = ["+X", "-X", "+Y", "-Y", "+Z", "-Z"].map((label) =>
    paintFace(label, mood),
  );
  const texture = new THREE.CubeTexture(faces);
  texture.needsUpdate = true;
  return texture;
}
