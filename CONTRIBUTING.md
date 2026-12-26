# Contributing

FieldGuide grows one term at a time. This page says how to add one, how to check your work, and what the app is built with. To start the app, see [Start it](README.md#start-it).

## Terms that wait for a page

These terms have no page yet. Take one, or bring your own.

### UI

- **Spacing Scale**: gaps and paddings from one short list of steps, often multiples of 8 px.
- **Elevation**: shadows that say which surface lies above which.
- **Density**: the same screen in compact, regular and roomy spacing.
- **Modal, Drawer and Sheet**: three ways to put one task in front of the page.
- **Toast**: a short message that goes away by itself.
- **Command Palette**: one search box that runs any action by name.
- **Focus Ring**: the outline that shows where the keyboard is.
- **Scrim**: a dark, see-through layer that pushes the page back behind an open panel.
- **Light Dismiss**: a menu that closes when you click anywhere outside it.
- **Hit Slop**: an invisible margin around a small control where a click still counts.
- **Touch Slop**: how far a finger or a mouse may drift before a press turns into a drag.
- **Container Query**: a component that arranges itself by the room it gets, not by the size of the window.
- **Grid Blowout**: one long item that widens its column and pushes the page off the screen.
- **Live Region**: a part of the page that a screen reader reads out when it changes.
- **Orthogonal Connector**: a line between two boxes that runs only straight across and straight down.
- **Marching Ants**: a dashed outline that keeps moving around whatever is selected.
- **Scrubbing**: dragging along a timeline or a chart to read each point as you pass it.
- **Detent**: a set position where a dial or a slider catches and comes to rest.

### UX & Flow

- **Fitts's Law**: a big, near target is faster to hit than a small, far one.
- **Hick's Law**: every added choice makes the decision slower.
- **Undo over Confirm**: let people take an action back instead of asking "Are you sure?".
- **Debounce and Throttle**: two ways to act less often than the events come in.
- **Dead Zone**: the small movement of a stick or a pointer that a control ignores.
- **Screen Shake**: a short jolt of the whole picture that makes a hit land.
- **Infinite Scroll and Pagination**: one endless list against numbered pages.
- **Layout Shift**: things on the page jump because something above them loaded late.
- **Poka-yoke**: a design that makes the wrong action impossible, instead of scolding you for it.
- **Preattentive Attributes**: the color, size or tilt that makes one item stand out before you look for it.
- **Flash of Unstyled Content**: the plain page that shows for a moment before its design has loaded.
- **Scroll Anchoring**: the line you are reading stays put when something above it changes size.
- **Reward Early, Punish Late**: a form that shows an error when you leave the field, and clears it as soon as you fix it.
- **Minimum Display Time**: a loading sign that, once it shows, stays long enough not to look like a flicker.
- **Safe Triangle**: a submenu that stays open while the pointer cuts across other items to reach it.

### Shaders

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
- **Color Ramp**: a strip of colors that turns gray values into any palette.
- **Smoothstep**: a soft, S-shaped step between two values, for edges that fade instead of cutting off.
- **Contact Shadow**: the small dark patch where a thing touches the floor, so that it does not seem to float.
- **Domain Warping**: noise bent by more noise, for swirls like marble or ink in water.
- **Metaballs**: round blobs that stretch toward each other and melt into one.
- **MatCap**: one picture of a lit ball that gives a model its material and its light.
- **Halation**: the thin red-orange ring that film shows around bright lights.
- **Reaction-Diffusion**: two made-up chemicals that spread and react until they form spots or stripes.
- **Moiré**: wavy bands that appear where two fine patterns overlap, slightly out of line.

### Visual Styles

- **Flat Design**: plain shapes and colors, with no shadows or textures.
- **Claymorphism**: puffy, rounded shapes that look molded.
- **Swiss Style**: a strict grid, plain type and a lot of white space.
- **Retro Terminal**: green or amber text on a dark tube screen, with scan lines.
- **Vaporwave**: pink and teal, sunsets, grids and old computer graphics.
- **Memphis**: loud patterns of squiggles, dots and triangles.
- **Duotone**: a picture printed in two colors only.
- **Film Grain**: fine noise over a picture or a surface.

### Art Styles

- **Line Art**: outlines only, with no fill or shading.
- **Flat Illustration**: simple shapes in flat colors, without depth.
- **Papercut**: layers of cut paper with a shadow under each.
- **Blueprint**: thin white lines and dimensions on blue.
- **Risograph**: a few grainy spot colors, printed slightly out of line.
- **ASCII Art**: pictures made of text characters.
- **Cross-hatching**: shading from crossing lines, denser where it is darker.
- **Guilloché**: the fine, looping line pattern on banknotes and certificates.

### Motion

- **Anticipation and Follow-through**: a small move the other way first, and a little overshoot at the end.
- **Scroll-linked Animation**: motion that follows the scroll position instead of a clock.
- **Shared Element Transition**: one element that travels and reshapes between two views.
- **Inertia and Rubber-banding**: content that keeps moving after a flick, and stretches at the end of a list.
- **Motion Blur**: a smear along the direction of fast movement.
- **Morphing**: one shape that turns into another.
- **Reduced Motion**: the calmer version for people who ask for less movement.
- **Anchor Point**: the one spot that stays still while a shape turns or grows around it.
- **Delta Time**: movement counted per second instead of per frame, so that it runs equally fast on every screen.
- **Trim Path**: showing only part of a line, so that it can draw itself.
- **Exponential Smoothing**: closing a fixed share of the gap at every step, quick at first and softer toward the end.
- **FLIP**: items that slide to their new places when the layout changes, instead of jumping there.
- **Interruptible Animation**: a move that can turn around halfway, without finishing first and without a jump.
- **Line Boil**: drawn lines that keep wobbling while the picture stands still, as in old cartoons.
- **Animating on Twos**: each drawing held for two frames, for the look of a hand-drawn cartoon.

### Typography

- **Tabular Figures**: digits that all take the same width, so that a running number does not jitter.
- **Widows and Orphans**: a single word or line of a paragraph that ends up alone.
- **Measure**: how long a line of text is, comfortable at about 45 to 75 characters.
- **Fluid Typography**: text that grows and shrinks smoothly with the window, without sudden jumps.
- **Copyfitting**: picking the type size so that a text exactly fills its space.

### Charts

- **Redundant Encoding**: the same fact shown twice, such as by color and by shape, for anyone who misses one of them.
- **Direct Labeling**: each name written at the end of its own line, instead of in a legend.
- **Text Halo**: a thin edge in the background color around letters, so that they stay readable on a map.
- **Small Multiples**: a grid of little charts with the same scale, one for each part of the data.

### Color

- **Tinted Neutrals**: grays with a drop of one color mixed in, often the color of the brand.
- **Perceptual Uniformity**: a color space where equal steps in the numbers look like equal steps to the eye.
- **Split Toning**: one color in the dark parts of a picture and another in the bright parts.

### Film & Photo

- **Rolling Shutter**: a camera that reads the picture line by line, so that fast things lean, bend or wobble.

### Code, for later

Parked while FieldGuide stays about creative work. Each page would show, beside the picture, the code that its demo runs.

- **Build first**: Race Condition, Event Loop, Big O Notation, Hash Table, Memoization, Idempotency, Retry with Backoff and Jitter, Rate Limiting, Database Index, N+1 Query, Merge and Rebase, SQL Injection.
- **Code basics**: Closure, Value and Reference, Shallow and Deep Copy, Immutability, Pure Function and Side Effect, Recursion and Stack Overflow, Map/Filter/Reduce, Regular Expression, Floating-point Error, Integer Overflow, Off-by-one Error, Character Encoding, Time Zones and UTC, Rising Edge, Hysteresis, Monotonic Clock.
- **Data and algorithms**: Array and Linked List, Stack and Queue, Binary Search, Sorting, Binary Tree, Heap and Priority Queue, Breadth-first and Depth-first Search, Shortest Path, Trie, Dynamic Programming, LRU Cache, Bloom Filter.
- **Async and concurrency**: Promise and async/await, Mutex and Semaphore, Deadlock, Concurrency and Parallelism, Process and Thread, Backpressure, Cancellation and Stale Responses, Single-flight, Time of Check to Time of Use.
- **Web and network**: HTTP Status Codes, Latency and Throughput, HTTP Caching, CDN, CORS, Cookies and Local Storage, Polling vs Server-sent Events vs WebSocket, Server Rendering and Hydration, Code Splitting and Lazy Loading, Tree Shaking, List Virtualization, DNS Lookup, TLS Handshake, Stale-while-revalidate.
- **Databases**: Joins, Primary and Foreign Key, Transaction and ACID, Isolation Levels, Optimistic and Pessimistic Locking, Normalization, Replication Lag, Eventual Consistency, Sharding, Consistent Hashing, CAP Theorem.
- **Reliability and architecture**: Timeout, Circuit Breaker, Load Balancer, Message Queue and Dead Letter Queue, Publish and Subscribe, Feature Flag, Canary and Blue-green Deployment, Dependency Injection, Observer and Strategy, Fail-open and Fail-closed, Version Skew.
- **Testing, Git and workflow**: Cherry-pick, Reset vs Revert vs Restore, Merge Conflict, Semantic Versioning, Unit vs Integration vs End-to-end Tests, Mock vs Stub vs Fake, Flaky Test, Code Coverage, Stack Trace, CI/CD Pipeline.
- **Security**: Cross-site Scripting, Cross-site Request Forgery, Authentication and Authorization, Hashing vs Encryption vs Encoding, Password Salt, JSON Web Token, Least Privilege.
- **Team slang**, which needs another kind of page: Technical Debt, Code Smell, Refactoring, Yak Shaving, Bikeshedding, Rubber Duck Debugging, Heisenbug, Footgun, Leaky Abstraction, YAGNI, DRY.

## Add a specimen

A specimen is one term with its page. What belongs to it alone is in a folder of its own, `src/terms/<id>/`:

- `term.ts`: its name, its meaning and the words the search reads.
- `sources.ts`: where to read more.
- `sandbox.ts`: its settings and its prompt.
- `Demo.tsx`: the demo, with its styles in `Demo.css` if it needs any.
- `model.ts`: the logic behind the demo, with its test in `model.test.ts`.
- `shader.ts`: its own shader, if it has one.
- `illustration.html`: a drawing, if it has one.

The first four are always there. Code that several terms use goes in `src/lib/`, `src/shaders/` or `src/models/`.

It takes six steps:

1. Copy `term.ts` from the folder of a neighbor to `src/terms/<id>/` and change every field. In `src/data/terms.ts`, add the id to `specimenOrder`, at the end of its category, then import the term and list it in `terms`. If the term is on the list above, take it off. Two tests need a line for it: in `src/data/terms.test.ts` a word that the text has to hold, and in `src/lib/search.test.ts` what someone would type who has seen it and does not know the word.
2. In `sources.ts`, give it one to three sources, and list them in `src/data/sources.ts`, at the same place as in `specimenOrder`. [Give sources](#give-sources) says which.
3. In `sandbox.ts`, write its settings and its prompt, and list them in `src/data/sandboxes.ts`.
4. Build the demo in `Demo.tsx`, read the settings with `useSandbox("<id>")`, and list it in `src/demos/registry.ts`, under the name you gave in `demo.module`. Start the demo with its picture, so that it shows before anyone scrolls. When someone asks for less motion, it has to stand still.
5. In `e2e/all-specimens.mjs`, add a step to `BY_HAND` for what you can do on the stage, the box that holds the demo. Every term needs one. A setting that only shows in motion goes in `NOT_AT_REST`.
6. With the app running, run `npm run readme <id>`. It takes the picture for the README and adds the term to the lists there. Look at the picture. If it misses the point, give the term a line in `CARDS` in `scripts/readme-pictures.mjs`.

Step 3 is the heart of a page. One definition draws the control panel, drives the demo, and writes the prompt, so the three cannot drift apart:

```ts
export const settings = sandbox({
  params: {
    size: range("Size", { min: 40, max: 200, step: 10, initial: 120, unit: "px" }),
    outline: toggle("Outline", true),
  },
  presets: { Small: { size: 60 } },
  prompt: (v, t) =>
    live`Draw a blob ${t.size} wide, ${v.outline ? "with an outline" : "without an outline"}.`,
});
```

Everything inside `${...}` is highlighted in the prompt. Give a setting `view: true` when it only changes how you look at the demo. There are also `choice`, `color`, and `text` settings, and `stage` for values you change on the demo itself.

A page can also have an illustration: a playful drawing in a second tab, for someone who has never met the idea. The demo stays the real thing, built from working parts, and always comes first. An illustration is one web page, `illustration.html` in the folder of the term, with its styles and its script inside. List it in `src/demos/registry.ts` next to the demo, and give that name as `illustration` in `term.ts`. The app adds its fonts, and sets `data-theme` on its `<html>` to `light` or `dark`, also while the page is open. Like a demo, it stands still for people who ask for less motion.

Does your demo have its own shader? Put `<ShaderCode parts={{ Shape: yourShader }} />` below the stage, and people can read and copy the code that runs.

Search, categories, and related links all read from `terms`. The page shows `aliases` as "also called", so list only other names that people really use for the same thing, and that you have read on a page you trust. A part of it, a tool for it, one kind of it or a looser word goes in `tags`, which only the search reads.

## Write for someone who does not know the word

People come here with a look or a feel in mind, and no name for it. Write every page for them.

- Start the meaning with what you see or feel. Then say how it comes about.
- Keep it to three short sentences, 260 characters in all. The first has to make sense alone: the README shows it when the pointer rests on the picture.
- Use a word of the trade only when the same sentence explains it. Formulas, code and the names of tools belong in the prompt.
- Put the everyday words for it in `tags`, like "gray boxes while loading" for a skeleton screen. The search counts every word someone types, so a description finds the page too.

The same goes for captions, hints and the notes on sources.

## Give sources

Every page ends with one to three sources, so that a reader can go deeper. Each is a link that opens in a new tab, with the people behind it and one sentence on what is there.

- Pick a page that explains the term well. Add the paper or the post the term comes from, when you can find it.
- Open the page and read it before you list it. If it says something else than our page does, find out which is right and fix ours.
- Write the title and the names the way the page shows them. End the names without a full stop or a comma, so `Adobe` and not `Adobe Inc.`: the page writes those itself. Leave the year out when the page gives none, and for a manual or a specification that keeps changing.
- Use the page's own `https` address, copied from the address bar: no link shortener, and none of the tracking parts some sites add after a `?`.
- Write the note yourself: one sentence of at most 110 characters, that starts with a capital letter or a digit and ends with a full stop. Say what the reader finds there, and do not quote the page. Give no section or page number of a page that keeps changing. Name the part instead.
- Say that a work was the first, or that it named something, only when another source says so too. A page cannot prove that about itself.

`npm test` checks the form of every entry. `npm run sources` opens every address and lists the pages that are gone, that have moved to another site, or that no longer show the title we give them. It reads titles only, so whether a note or a year still holds is for you to read. It needs the internet, and says so when no address answers. Some sites turn a script away, and it lists those as shut: open them by hand.

## Keep it self-contained

FieldGuide loads nothing from other sites: no fonts, pictures, models or scripts. It works without the internet, and nothing breaks when another site goes away. So put everything a page needs in this repository, or draw it in code. Only add files that you made yourself, or whose license lets anyone share them.

Two checks watch this. `npm test` fails when a file in `src/` holds a web address, and `npm run test:e2e` blocks every other site. The one exception is the `sources.ts` of each term. Its addresses are links for the reader, and the app loads nothing from them.

To add a 3D model, put its `.obj` file in `src/models/` and read it the way `suzanne.ts` does there.

## Check your work

```bash
npm run typecheck
npm test
npm run build
```

`npm test` checks that every setting changes the prompt, and works every control on every page the way an agent would. With the app running, `npm run test:e2e` does it again in a real Chrome, by keyboard and mouse, and checks that the picture changes too.

To check one term only, set `FIELDGUIDE_ONLY` to its id for `npm run test:e2e`, and run `npm run sources <id>`. `FIELDGUIDE_URL` says where the app runs, if it is not on port 4173.

`npm test` also keeps hot reload working. A component file outside `src/components/ui` may export components and types, and nothing else. The check knows a component as `export function Name`, with or without `default`, or as a class that extends `Component`. Put hooks, contexts and constants in a `.ts` file of their own, and keep a context in `import.meta.hot.data`, the way `useSandbox.ts` does. A file that holds a class component may import `react` and nothing else. If the class is built on a class from another component file, it may import that file too, unless it is in `src/components/ui`. Hot reload cannot update a mixed file in place, and it mounts a class component again whenever its file runs again. Either one can leave the pages you have open on an error message when several files are saved at once.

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

The app stays quiet, so that the demos stand out: the Inter typeface, thin borders, underlined tabs and blue controls. It starts light, and a button turns it dark. Demos keep their own colors in both.

Theme the shell by editing the CSS custom properties in `src/index.css` (`--fg-canvas`, `--fg-surface`, `--fg-accent`, and the light/dark overrides).

## The 3D scene

The Shader page shows the scene from Dennis's computer graphics final. It was written in C++ and OpenGL 4.1, and all of it is rebuilt here:

- **The monkey** is Suzanne, the test model that comes with Blender, in `src/models/`.
- **The pill** is made in code, and so is the grid on it, in `src/terms/shader/testGrid.ts`.
- **The sky** is painted in code, in `src/lib/cubeTexture.ts`. It colors a direction, not a pixel, so the six pictures fit together without a seam.
- **The ground** is a flat sheet. Its hills only exist in the shader.

Four of its shaders have a page of their own. They live in `src/shaders/`, and **Shader code** on each page shows the very text that runs:

- **fBm Terrain**. Up to 6 octaves of value noise with Hermite smoothing, and normals from finite differences. The noise uses a whole-number (PCG) hash, which gives the same hills on every graphics card. The colors are scaled to the height the octaves can reach, then spread with `smoothstep(0.2, 0.8, h)`, so all six show.
- **Toon / Cel Shading**. `getSteppedLight` gives as many flat shades as there are layers, from shadow to full light.
- **Phong + Attenuation**. The light fades with an inverse-quadratic attenuation. The highlight is scaled by `dot(N, L)`, so the dark side never shines.
- **Cubemap Skybox**. A `samplerCube`, and the `pos.xyww` trick that keeps the sky behind everything else. The camera's position is taken out of the view matrix, so you never get closer to the sky.

Their live uniforms sit on the controls of each page.
