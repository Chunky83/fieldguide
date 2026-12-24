# Contributing

FieldGuide grows one term at a time. This page says how to add one, how to check your work, and what the app is built with. To start the app, see [Start it](README.md#start-it).

## Terms that wait for a page

These terms have no page yet. Take one, or bring your own. The first three of each list are being built now.

### UI

- **Skeleton Screen**: gray shapes in the layout of the content, shown while it loads.
- **Type Scale**: text sizes that step up from one base size by one ratio.
- **Empty State**: what a screen says when it has nothing to show yet.
- **Spacing Scale**: gaps and paddings from one short list of steps, often multiples of 8 px.
- **Elevation**: shadows that say which surface lies above which.
- **Density**: the same screen in compact, regular and roomy spacing.
- **Modal, Drawer and Sheet**: three ways to put one task in front of the page.
- **Toast**: a short message that goes away by itself.
- **Command Palette**: one search box that runs any action by name.
- **Focus Ring**: the outline that shows where the keyboard is.

### UX & Flow

- **Input Buffering**: a press that comes a moment too early still counts.
- **Optimistic UI**: show the result at once, and take it back if the server says no.
- **Progressive Disclosure**: the common options first, the rest on request.
- **Fitts's Law**: a big, near target is faster to hit than a small, far one.
- **Hick's Law**: every added choice makes the decision slower.
- **Undo over Confirm**: let people take an action back instead of asking "Are you sure?".
- **Debounce and Throttle**: two ways to act less often than the events come in.
- **Dead Zone**: the small movement of a stick or a pointer that a control ignores.
- **Hit Stop and Screen Shake**: a short freeze and a jolt that make a hit land.
- **Infinite Scroll and Pagination**: one endless list against numbered pages.

### Shaders

- **Ambient Occlusion**: creases and contact points get less of the surrounding light.
- **Specular Occlusion**: the same for reflections, so creases do not glow.
- **Normal Mapping**: fine relief from a texture, on geometry that stays flat.
- **Bloom**: bright areas spill a soft glow over their surroundings.
- **Tone Mapping**: fitting the full brightness range of a scene into what a screen can show.
- **Subsurface Scattering**: light that enters skin, wax or leaves and comes out nearby.
- **Signed Distance Field**: a shape stored as the distance to its edge, for soft blends and crisp text.
- **Ray Marching**: drawing a scene by stepping along each ray until it hits something.
- **Shadow Mapping**: shadows from a picture taken at the light, hard or soft.
- **Parallax Mapping**: depth in a flat surface, from shifting its texture with the view.
- **Chromatic Aberration**: colored fringes toward the edges, as from a cheap lens.
- **Depth of Field**: sharp at one distance, blurred before and behind it.
- **Voronoi Noise**: cells around scattered points, for stone, scales and cracks.
- **Outline**: inked edges around shapes, drawn from the mesh or from the picture.

### Visual Styles

- **Neumorphism**: soft shapes pushed out of their own background, or pressed into it.
- **Neo-brutalism**: thick outlines, flat loud colors and hard shadows.
- **Mesh Gradient**: several colors that melt into each other across a surface.
- **Flat Design**: plain shapes and colors, with no shadows or textures.
- **Claymorphism**: puffy, rounded shapes that look molded.
- **Swiss Style**: a strict grid, plain type and a lot of white space.
- **Retro Terminal**: green or amber text on a dark tube screen, with scan lines.
- **Vaporwave**: pink and teal, sunsets, grids and old computer graphics.
- **Memphis**: loud patterns of squiggles, dots and triangles.
- **Duotone**: a picture printed in two colors only.
- **Film Grain**: fine noise over a picture or a surface.

### Art Styles

- **Pixel Art**: pictures from few, visible pixels and a short list of colors.
- **Voxel**: 3D pictures built from small cubes.
- **Halftone**: shades made of dots that grow and shrink.
- **Line Art**: outlines only, with no fill or shading.
- **Flat Illustration**: simple shapes in flat colors, without depth.
- **Papercut**: layers of cut paper with a shadow under each.
- **Blueprint**: thin white lines and dimensions on blue.
- **Risograph**: a few grainy spot colors, printed slightly out of line.
- **ASCII Art**: pictures made of text characters.
- **Cross-hatching**: shading from crossing lines, denser where it is darker.

### Motion

- **Stagger**: items start one after another instead of all at once.
- **Squash and Stretch**: a moving shape flattens and lengthens, and keeps its volume.
- **Parallax**: near layers move faster than far ones.
- **Anticipation and Follow-through**: a small move the other way first, and a little overshoot at the end.
- **Scroll-linked Animation**: motion that follows the scroll position instead of a clock.
- **Shared Element Transition**: one element that travels and reshapes between two views.
- **Inertia and Rubber-banding**: content that keeps moving after a flick, and stretches at the end of a list.
- **Motion Blur**: a smear along the direction of fast movement.
- **Morphing**: one shape that turns into another.
- **Reduced Motion**: the calmer version for people who ask for less movement.

## Add a specimen

A specimen is one term with its page, and it takes five steps:

1. In `src/data/terms.ts`, add the id to `specimenOrder` and an entry to `terms`: name, meaning, when to use it, related terms.
2. In `src/data/sandboxes.ts`, add its settings and its prompt.
3. Build the demo in `src/demos/`, read the settings with `useSandbox("<id>")`, and list the file in `src/demos/registry.ts`. Start the demo with its picture: the prompt floats below it, and never hides more than a fifth of it.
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

Does your demo have its own shader? Put `<ShaderCode parts={{ Shape: yourShader }} />` below the stage, and people can read and copy the code that runs.

Search, categories, and related links all read from `terms`.

## Keep it self-contained

FieldGuide loads nothing from other sites: no fonts, pictures, models or scripts. It works without the internet, and nothing breaks when another site goes away. So put everything a page needs in this repository, or draw it in code. Only add files that you made yourself, or whose license lets anyone share them.

Two checks watch this. `npm test` fails when a file in `src/` holds a web address, and `npm run test:e2e` blocks every other site.

To add a 3D model, put its `.obj` file in `src/models/` and read it the way `suzanne.ts` does there.

## Check your work

```bash
npm run typecheck
npm test
npm run build
```

`npm test` checks that every setting changes the prompt, and works every control on every page the way an agent would. With the app running, `npm run test:e2e` does it again in a real Chrome, by keyboard and mouse, and checks that the picture changes too.

`npm test` also keeps hot reload working. A component file outside `src/components/ui` may export components and types, and nothing else. The check knows a component as `export function Name`, with or without `default`, or as a class that extends `Component`. Put hooks, contexts and constants in a `.ts` file of their own, and keep a context in `import.meta.hot.data`, the way `useSandbox.ts` does. A file that holds a class component may import `react` and nothing else. Hot reload cannot update a mixed file in place, and it mounts a class component again whenever its file runs again. Either one can leave the pages you have open on an error message when several files are saved at once.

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

## The 3D scene

The Shader page shows the scene from Dennis's computer graphics final. It was written in C++ and OpenGL 4.1, and all of it is rebuilt here:

- **The monkey** is Suzanne, the test model that comes with Blender, in `src/models/`.
- **The pill** is made in code, and so is the grid on it, in `src/lib/testGrid.ts`.
- **The sky** is painted in code, in `src/lib/cubeTexture.ts`. It colors a direction, not a pixel, so the six pictures fit together without a seam.
- **The ground** is a flat sheet. Its hills only exist in the shader.

Four of its shaders have a page of their own. They live in `src/shaders/`, and **Shader code** on each page shows the very text that runs:

- **fBm Terrain**. Up to 6 octaves of value noise with Hermite smoothing, and normals from finite differences. The noise uses a whole-number (PCG) hash, which gives the same hills on every graphics card. The colors are scaled to the height the octaves can reach, then spread with `smoothstep(0.2, 0.8, h)`, so all six show.
- **Toon / Cel Shading**. `getSteppedLight` gives as many flat shades as there are layers, from shadow to full light.
- **Phong + Attenuation**. The light fades with an inverse-quadratic attenuation. The highlight is scaled by `dot(N, L)`, so the dark side never shines.
- **Cubemap Skybox**. A `samplerCube`, and the `pos.xyww` trick that keeps the sky behind everything else. The camera's position is taken out of the view matrix, so you never get closer to the sky.

Their live uniforms sit on the controls of each page.
