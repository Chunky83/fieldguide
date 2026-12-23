# FieldGuide: an illustrated and interactive reference vibe

Name the look, see the math, prompt the build. FieldGuide is the visual dictionary for UI, shaders, and 3D. It collects interactive specimens for UI, motion, and shaders so you can recognize a technique, watch the parameters move, and copy a prompt that names it precisely.

Twenty-one terms cover UI, UX & Flow, Shaders, Visual Styles, Art Styles, and Motion. Each term has a live explainer, use/avoid notes, related terms, and a one-click prompt recipe.

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS v4 and `shadcn/ui`
- React Three Fiber, `@react-three/drei`, and Three.js
- Custom GLSL `ShaderMaterial` specimens
- `motion` (`motion/react`) for spring interaction
- Vitest and Testing Library

`ui-sdk` is not available as a public package. `@ui-sdk/react` exists as a headless `0.1.0-beta` primitive kit and does not replace the styled `shadcn/ui` layer this reference needs, so FieldGuide keeps the `shadcn/ui` shell and a typed prompt-recipe layer that can grow without a second component system.

## Run

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

The app serves specimen routes at `/t/<id>`, for example `/t/fbm-terrain`.

## Add a specimen

The registry is the source of truth. Add one `TermEntry` in `src/data/terms.ts`, append its id to `specimenOrder`, and point `demo.module` at a component in `src/demos/`.

```ts
export interface TermEntry {
  id: string;
  name: string;
  aliases: string[];
  category: TermCategory;
  tags: string[];
  meaning: string;
  useWhen: string[];
  avoidWhen: string[];
  related: string[];
  prompt: PromptRecipe;
  demo: {
    renderer: DemoRendererKind;
    module: string;
    controls: DemoControl[];
    assets?: AssetBundle; // poster, optional Draco .glb, textures
  };
  source?: { label: string; url: string };
  status: "draft" | "reviewed";
}
```

Search, category tabs, related links, and prompt copy all read from that registry. A later Blender `.glb` only needs an `AssetBundle` on the entry.

Theme the shell by editing the CSS custom properties in `src/index.css` (`--fg-canvas`, `--fg-surface`, `--fg-accent`, and the light/dark overrides).

## Shader attribution

Four OpenGL 4.1 GLSL shader pairs are ported from Dennis's computer graphics final in [`Chunky83/stress`](https://github.com/Chunky83/stress):

- fBm Terrain (`shaders/fBm/`)
- Toon / Cel Shading (`shaders/toon/`)
- Phong + Attenuation (`shaders/basic.vert`, `shaders/basic.frag`)
- Cubemap Skybox (`shaders/skybox/`)

The ports keep the original math: 6-octave value noise with Hermite smoothing, finite-difference normals, `getSteppedLight`, inverse-quadratic attenuation, and the `samplerCube` + `pos.xyww` skybox trick. Live uniforms sit on the specimen controls.

## Aesthetic

The shell is a clean light-first reference: Inter type, hairline borders, underline category tabs, and sky-blue controls. A dark toggle keeps the same restrained layout. Specimens keep their own color so the live explainers stay readable.
