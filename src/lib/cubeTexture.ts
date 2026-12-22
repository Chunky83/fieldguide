import * as THREE from "three";

export type SkyMood = "day" | "dusk" | "night";

const MOODS: Record<SkyMood, { top: string; bottom: string; star: boolean }> = {
  day: { top: "#7eb0d6", bottom: "#d7c39a", star: false },
  dusk: { top: "#2b3358", bottom: "#d07a4a", star: false },
  night: { top: "#070b16", bottom: "#1a2438", star: true },
};

function paintFace(label: string, mood: SkyMood) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const palette = MOODS[mood];
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, palette.top);
  gradient.addColorStop(1, palette.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  if (palette.star) {
    ctx.fillStyle = "#f4f0e6";
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 47) % 256, (i * 91) % 256, 2, 2);
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.strokeRect(8, 8, 240, 240);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "42px IBM Plex Mono, monospace";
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
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
