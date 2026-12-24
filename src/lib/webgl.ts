// Three.js draws with WebGL 2 and nothing older, so the first WebGL does not count.
export function detectWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const graphics = document.createElement("canvas").getContext("webgl2");
    // A browser keeps only so many of these alive, and this one was made just to ask.
    graphics?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(graphics);
  } catch {
    return false;
  }
}
