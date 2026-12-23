# FieldGuide: an illustrated and interactive reference vibe

Name the look, see the math, prompt the build. FieldGuide is the visual dictionary for UI, shaders, and 3D. It collects interactive specimens for UI, motion, and shaders so you can recognize a technique, watch the parameters move, and copy a prompt that names it precisely.

Twenty-two terms cover UI, UX & Flow, Shaders, Visual Styles, Art Styles, and Motion. Each page is a small sandbox: every control changes the demo and the prompt together, so the prompt you copy describes what you see. Notes on when to use it, when not to, and related terms sit below.

## Stack

- React 19, TypeScript, Vite
- [`ui-sdk`](https://ui-sdk.dev) for how the controls behave: keyboard, focus, and names that screen readers and agents can use
- Tailwind CSS v4 and `shadcn/ui` for how they look
- React Three Fiber, `@react-three/drei`, and Three.js
- Custom GLSL `ShaderMaterial` specimens
- `motion` (`motion/react`) for spring interaction
- Vitest, Testing Library, and Playwright

`ui-sdk` is still in beta, so its version may need care when you update.

## Run

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

The app serves specimen routes at `/t/<id>`, for example `/t/fbm-terrain`.

`npm test` checks that every setting changes the prompt, and works every control on every page the way an agent would. With the app running, `npm run test:e2e` does it again in a real Chrome, by keyboard and mouse, and checks that the picture changes too.

## Add a specimen

1. In `src/data/terms.ts`, add the id to `specimenOrder` and an entry to `terms`: name, meaning, when to use it, related terms.
2. In `src/data/sandboxes.ts`, add its settings and its prompt.
3. Build the demo in `src/demos/`, read the settings with `useSandbox("<id>")`, and list the file in `src/demos/registry.ts`.
4. In `e2e/all-specimens.mjs`, add a step to `BY_HAND` for whatever you can do on the stage itself.

Step 2 is the heart of a page. One definition draws the control panel, drives the demo, and writes the prompt, so the three cannot drift apart:

```ts
blob: sandbox({
  params: {
    size: range("Size", { min: 40, max: 200, step: 10, initial: 120, unit: "px" }),
    outline: toggle("Outline", true),
  },
  presets: { Small: { size: 60 } },
  prompt: (v, t) =>
    live`Draw a ${t.size} blob ${v.outline ? "with an outline" : "without an outline"}.`,
}),
```

Everything inside `${...}` is highlighted in the prompt. Give a setting `view: true` when it only changes how you look at the demo. There are also `choice`, `color`, and `text` settings, and `stage` for values you change on the demo itself.

Search, categories, and related links all read from `terms`. A later Blender `.glb` only needs an `assets` entry there.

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
