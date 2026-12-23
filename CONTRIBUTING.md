# Contributing

FieldGuide grows one term at a time. This page says how to add one, how to check your work, and what the app is built with. To start the app, see [Start it](README.md#start-it).

## Add a specimen

A specimen is one term with its page, and it takes five steps:

1. In `src/data/terms.ts`, add the id to `specimenOrder` and an entry to `terms`: name, meaning, when to use it, related terms.
2. In `src/data/sandboxes.ts`, add its settings and its prompt.
3. Build the demo in `src/demos/`, read the settings with `useSandbox("<id>")`, and list the file in `src/demos/registry.ts`.
4. In `e2e/all-specimens.mjs`, add a step to `BY_HAND` for whatever you can do on the stage itself.
5. With the app running, run `npm run readme <id>`. It takes the picture for the README and adds the term to the lists there.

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

## Check your work

```bash
npm run typecheck
npm test
npm run build
```

`npm test` checks that every setting changes the prompt, and works every control on every page the way an agent would. With the app running, `npm run test:e2e` does it again in a real Chrome, by keyboard and mouse, and checks that the picture changes too.

## Keep the README in step

`npm run readme` writes the parts of the README that come from the app: the terms, the prompts, and every link to a page. The links use `homepage` in `package.json`, so that is the one place to change the address.

The pictures come from the app too. With the app running, `npm run readme <id>` takes those of one term again, `npm run readme clip` the clip at the top, and `npm run readme all` every one, in about six minutes. You need Chrome for that. `FIELDGUIDE_URL` says where the app runs, if it is not on port 4173.

## Stack

- React 19, TypeScript, Vite
- [`ui-sdk`](https://ui-sdk.dev) for how the controls behave: keyboard, focus, and names that screen readers and agents can use
- Tailwind CSS v4 and `shadcn/ui` for how they look
- React Three Fiber, `@react-three/drei`, and Three.js
- Custom GLSL `ShaderMaterial` specimens
- `motion` (`motion/react`) for spring interaction
- Vitest, Testing Library, and Playwright

`ui-sdk` is still in beta, so its version may need care when you update.

## Aesthetic

The shell is a clean light-first reference: Inter type, hairline borders, underline category tabs, and sky-blue controls. A dark toggle keeps the same restrained layout. Specimens keep their own color so the live explainers stay readable.

Theme the shell by editing the CSS custom properties in `src/index.css` (`--fg-canvas`, `--fg-surface`, `--fg-accent`, and the light/dark overrides).

## The four ported shaders

These started as ports of four OpenGL 4.1 GLSL shader pairs from Dennis's computer graphics final, the private repository `Chunky83/stress`. Mistakes in the math were fixed here. The originals still have them.

- **fBm Terrain**, from `shaders/fBm/`. Up to 6 octaves of value noise with Hermite smoothing, and normals from finite differences. The noise uses a whole-number (PCG) hash, which gives the same hills on every graphics card. The colors are scaled to the height the octaves can reach, then spread with `smoothstep(0.2, 0.8, h)`, so all six show.
- **Toon / Cel Shading**, from `shaders/toon/`. `getSteppedLight` gives as many flat shades as there are layers, from shadow to full light.
- **Phong + Attenuation**, from `shaders/basic.vert` and `shaders/basic.frag`. The light fades with an inverse-quadratic attenuation. The highlight is scaled by `dot(N, L)`, so the dark side never shines.
- **Cubemap Skybox**, from `shaders/skybox/`. A `samplerCube`, and the `pos.xyww` trick that keeps the sky behind everything else. The camera's position is taken out of the view matrix, so you never get closer to the sky.

Their live uniforms sit on the controls of each page.
