# FieldGuide

**Name the look, see the math, prompt the build.**

FieldGuide is a visual dictionary for UI, motion, shaders and 3D. Every term has its own small sandbox. Change a setting, and the demo and the prompt change together, so the prompt you copy describes what you see.

Here is one slider at work:

<!-- open: npm run readme writes this part -->
<p><a href="#start-it">
  <picture>
    <source media="(prefers-reduced-motion:reduce) and (max-width:480px) and (prefers-color-scheme:dark)" srcset="docs/readme/clip-phone-still-dark.webp">
    <source media="(prefers-reduced-motion:reduce) and (max-width:480px)" srcset="docs/readme/clip-phone-still-light.webp">
    <source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/clip-still-dark.webp">
    <source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/clip-still-light.webp">
    <source media="(max-width:480px) and (prefers-color-scheme:dark)" srcset="docs/readme/clip-phone-dark.webp">
    <source media="(max-width:480px)" srcset="docs/readme/clip-phone-light.webp">
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/clip-dark.webp">
    <img src="docs/readme/clip-light.webp" width="838" alt="The PBR Material page. As the Roughness slider moves, a gold ball turns from a mirror into dull cast metal, and the number and the words in the prompt change with it.">
  </picture>
</a></p>

> [!NOTE]
> You can play right here, on this page. Only the links to single terms need the app. It has no public copy yet, so [start your own](#start-it) to follow them.
<!-- /open -->

## What is that called?

You know the look, but not the word. Guess first, then open the answer. The last one is real 3D, and you can turn it.

<details name="look">
<summary>Rounded tiles in different sizes, packed tight on one page</summary>
<br>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/bento-grid-dark.webp"><img src="docs/readme/index/bento-grid-light.webp" width="144" alt="Bento Grid"></picture>

**Bento Grid.** Each tile holds one idea, like the boxes in a bento lunch.

</details>

<details name="look">
<summary>A knob on a screen that looks like a real knob</summary>
<br>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/skeuomorphism-dark.webp"><img src="docs/readme/index/skeuomorphism-light.webp" width="144" alt="Skeuomorphism"></picture>

**Skeuomorphism.** Digital controls that imitate real objects, with texture, highlights and shadows.

</details>

<details name="look">
<summary>A pattern of dots that makes a few colors look like many</summary>
<br>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/dithering-dark.webp"><img src="docs/readme/index/dithering-light.webp" width="144" alt="Dithering"></picture>

**Dithering.** It trades color depth for dots, so a small palette reads as a smooth gradient. That is where the retro look comes from.

</details>

<details name="look">
<summary>The glow around the edge of a force field</summary>
<br>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/fresnel-shader-dark.webp"><img src="docs/readme/index/fresnel-shader-light.webp" width="144" alt="Fresnel Shader"></picture>

**Fresnel Shader.** Surfaces look brighter when you look along them than when you look straight at them. It also draws rim light, glass edges and holograms.

</details>

<details name="look">
<summary>A shape with so few triangles that you can count them</summary>
<br>

**Low Poly.** Flat triangles, with every edge on show. This one has 20. Drag it, and count.

```stl
solid low-poly
facet normal 0 0 -1 outer loop vertex -4.83 -3.67 0 vertex -0.76 6.02 0 vertex 5.6 -2.35 0 endloop endfacet
facet normal 0.53 0.4 -0.75 outer loop vertex -0.76 6.02 0 vertex 7.82 5.94 6.07 vertex 5.6 -2.35 0 endloop endfacet
facet normal 0.94 -0.01 -0.33 outer loop vertex 7.82 5.94 6.07 vertex 9.06 -3.8 9.82 vertex 5.6 -2.35 0 endloop endfacet
facet normal 0.67 -0.67 -0.33 outer loop vertex 9.06 -3.8 9.82 vertex 1.24 -9.74 6.07 vertex 5.6 -2.35 0 endloop endfacet
facet normal 0.08 -0.66 -0.75 outer loop vertex 1.24 -9.74 6.07 vertex -4.83 -3.67 0 vertex 5.6 -2.35 0 endloop endfacet
facet normal 0.24 0.91 -0.33 outer loop vertex -0.76 6.02 0 vertex -1.24 9.74 9.82 vertex 7.82 5.94 6.07 endloop endfacet
facet normal -0.61 0.26 -0.75 outer loop vertex -4.83 -3.67 0 vertex -9.06 3.8 6.07 vertex -0.76 6.02 0 endloop endfacet
facet normal -0.48 -0.81 -0.33 outer loop vertex 1.24 -9.74 6.07 vertex -7.82 -5.94 9.82 vertex -4.83 -3.67 0 endloop endfacet
facet normal 0.46 -0.82 0.33 outer loop vertex 9.06 -3.8 9.82 vertex 0.76 -6.02 15.89 vertex 1.24 -9.74 6.07 endloop endfacet
facet normal 0.91 0.24 0.33 outer loop vertex 7.82 5.94 6.07 vertex 4.83 3.67 15.89 vertex 9.06 -3.8 9.82 endloop endfacet
facet normal -0.67 0.67 0.33 outer loop vertex -1.24 9.74 9.82 vertex -9.06 3.8 6.07 vertex -5.6 2.35 15.89 endloop endfacet
facet normal -0.94 0.01 0.33 outer loop vertex -9.06 3.8 6.07 vertex -7.82 -5.94 9.82 vertex -5.6 2.35 15.89 endloop endfacet
facet normal -0.53 -0.4 0.75 outer loop vertex -7.82 -5.94 9.82 vertex 0.76 -6.02 15.89 vertex -5.6 2.35 15.89 endloop endfacet
facet normal 0 0 1 outer loop vertex 0.76 -6.02 15.89 vertex 4.83 3.67 15.89 vertex -5.6 2.35 15.89 endloop endfacet
facet normal -0.08 0.66 0.75 outer loop vertex 4.83 3.67 15.89 vertex -1.24 9.74 9.82 vertex -5.6 2.35 15.89 endloop endfacet
facet normal -0.46 0.82 -0.33 outer loop vertex -1.24 9.74 9.82 vertex -0.76 6.02 0 vertex -9.06 3.8 6.07 endloop endfacet
facet normal -0.91 -0.24 -0.33 outer loop vertex -9.06 3.8 6.07 vertex -4.83 -3.67 0 vertex -7.82 -5.94 9.82 endloop endfacet
facet normal -0.24 -0.91 0.33 outer loop vertex -7.82 -5.94 9.82 vertex 1.24 -9.74 6.07 vertex 0.76 -6.02 15.89 endloop endfacet
facet normal 0.61 -0.26 0.75 outer loop vertex 0.76 -6.02 15.89 vertex 9.06 -3.8 9.82 vertex 4.83 3.67 15.89 endloop endfacet
facet normal 0.48 0.81 0.33 outer loop vertex 4.83 3.67 15.89 vertex 7.82 5.94 6.07 vertex -1.24 9.74 9.82 endloop endfacet
endsolid low-poly
```

</details>

Once you have the word, you can look it up, play with it and ask for it.

## Try this first

Three demos, each stuck on a bad setting. Pick a better one, and the demo changes. So does its prompt: the **bold** words come from the settings.

### Coyote Time: can you be late and still make the jump?

The box runs off a ledge, and the jump comes about 60 ms too late. A grace window lets a late press still count. The name is from the cartoon coyote who hangs in the air after running off a cliff.

<!-- coyote-time: npm run readme writes this part -->
<details name="coyote-time" open>
<summary><b>Grace window 0ms</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/coyote-time-0-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/coyote-time-0-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/coyote-time-0-dark.webp"><img src="docs/readme/tour/coyote-time-0-light.webp" align="right" width="360" alt="The Coyote Time demo with Grace window 0ms"></picture>
The box falls. Without a grace window, every late press is a miss.

> Use **no coyote time**: **stop accepting the action the moment** the user leaves the valid zone.

</details>

<details name="coyote-time">
<summary><b>Grace window 50ms</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/coyote-time-50-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/coyote-time-50-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/coyote-time-50-dark.webp"><img src="docs/readme/tour/coyote-time-50-light.webp" align="right" width="360" alt="The Coyote Time demo with Grace window 50ms"></picture>
Still a fall. The window closes just before the press.

> Add coyote time: keep accepting the action for **50ms** after the user leaves the valid zone, so near misses still register.

</details>

<details name="coyote-time">
<summary><b>Grace window 120ms</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/coyote-time-120-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/coyote-time-120-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/coyote-time-120-dark.webp"><img src="docs/readme/tour/coyote-time-120-light.webp" align="right" width="360" alt="The Coyote Time demo with Grace window 120ms"></picture>
It makes the jump. The dashed box is the fall it was saved from.

> Add coyote time: keep accepting the action for **120ms** after the user leaves the valid zone, so near misses still register.

</details>

<br clear="all">
<!-- /coyote-time -->

**In the app:** open [Coyote Time](http://127.0.0.1:4173/t/coyote-time) and press **Jump** yourself. Drag **Grace window**, and watch the dashed box. It is the fall you were saved from.

### Glassmorphism: how thin can the glass get?

Frosted panels that blur what sits behind them. They look good until nobody can read the text on them. Text needs a contrast of at least 4.5 to 1.

<!-- glassmorphism: npm run readme writes this part -->
<details name="glassmorphism" open>
<summary><b>White fill 6%</b></summary>
<br clear="all">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/glassmorphism-6-dark.webp"><img src="docs/readme/tour/glassmorphism-6-light.webp" align="right" width="360" alt="The Glassmorphism demo with White fill 6%"></picture>
Lovely glass, but the words sink into the blue.

> Use glassmorphism: **16px** backdrop blur, **6%** white fill, 1px light border and a soft shadow over a vivid gradient. Set **dark** text on it and keep its contrast at least 4.5 to 1.

</details>

<details name="glassmorphism">
<summary><b>White fill 16%</b></summary>
<br clear="all">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/glassmorphism-16-dark.webp"><img src="docs/readme/tour/glassmorphism-16-light.webp" align="right" width="360" alt="The Glassmorphism demo with White fill 16%"></picture>
This is as thin as it gets. One step less, and the text is too hard to read.

> Use glassmorphism: **16px** backdrop blur, **16%** white fill, 1px light border and a soft shadow over a vivid gradient. Set **dark** text on it and keep its contrast at least 4.5 to 1.

</details>

<details name="glassmorphism">
<summary><b>White fill 30%</b></summary>
<br clear="all">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/glassmorphism-30-dark.webp"><img src="docs/readme/tour/glassmorphism-30-light.webp" align="right" width="360" alt="The Glassmorphism demo with White fill 30%"></picture>
Easy to read, but the blue fades, and so does the look of glass.

> Use glassmorphism: **16px** backdrop blur, **30%** white fill, 1px light border and a soft shadow over a vivid gradient. Set **dark** text on it and keep its contrast at least 4.5 to 1.

</details>

<br clear="all">
<!-- /glassmorphism -->

**In the app:** open [Glassmorphism](http://127.0.0.1:4173/t/glassmorphism) and drag the glass around. Watch the contrast in the line below it. Then drag **White fill** down until the check mark turns into a warning.

### Spring Physics: which one is at rest first?

Motion driven by a simulated spring instead of a fixed duration. It can shoot past its target and swing back. Damping is the friction that calms it down.

<!-- spring-physics: npm run readme writes this part -->
<details name="spring-physics" open>
<summary><b>Damping 6</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/spring-physics-6-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/spring-physics-6-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/spring-physics-6-dark.webp"><img src="docs/readme/tour/spring-physics-6-light.webp" align="right" width="360" alt="The Spring Physics demo with Damping 6"></picture>
It shoots past the target and swings back, again and again.

> Animate with a spring: stiffness **180**, damping **6**, mass **1.0**. Expect **about 49% overshoot** and a settle time near **1.50s**. Allow interruption and carry velocity over.

</details>

<details name="spring-physics">
<summary><b>Damping 24</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/spring-physics-24-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/spring-physics-24-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/spring-physics-24-dark.webp"><img src="docs/readme/tour/spring-physics-24-light.webp" align="right" width="360" alt="The Spring Physics demo with Damping 24"></picture>
No bounce, and the first one to rest.

> Animate with a spring: stiffness **180**, damping **24**, mass **1.0**. Expect **no overshoot** and a settle time near **0.38s**. Allow interruption and carry velocity over.

</details>

<details name="spring-physics">
<summary><b>Damping 60</b></summary>
<br clear="all">

<picture><source media="(prefers-reduced-motion:reduce) and (prefers-color-scheme:dark)" srcset="docs/readme/tour/spring-physics-60-still-dark.webp"><source media="(prefers-reduced-motion:reduce)" srcset="docs/readme/tour/spring-physics-60-still-light.webp"><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tour/spring-physics-60-dark.webp"><img src="docs/readme/tour/spring-physics-60-light.webp" align="right" width="360" alt="The Spring Physics demo with Damping 60"></picture>
No bounce either, but now it crawls. It takes as long as the one that wobbles.

> Animate with a spring: stiffness **180**, damping **60**, mass **1.0**. Expect **no overshoot** and a settle time near **1.48s**. Allow interruption and carry velocity over.

</details>

<br clear="all">
<!-- /spring-physics -->

**In the app:** open [Spring Physics](http://127.0.0.1:4173/t/spring-physics), drag the dashed box and let go. The block chases it. Drag **Damping**, and watch the bump in the curve.

## Find it by its look

<!-- index: npm run readme writes this part -->
23 terms in 6 categories. Point at a picture to read what it means. Once you have [started the app](#start-it), a click opens its page.

### UI

How a screen is laid out, and what the eye finds first.

<a href="http://127.0.0.1:4173/t/wireframe" title="A rough sketch of a screen that shows layout, content blocks and flow before any visual design."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/wireframe-dark.webp"><img src="docs/readme/index/wireframe-light.webp" width="144" alt="Wireframe"></picture></a>
<a href="http://127.0.0.1:4173/t/visual-hierarchy" title="The order the eye reads a screen, set by size, weight, contrast, color and spacing."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/visual-hierarchy-dark.webp"><img src="docs/readme/index/visual-hierarchy-light.webp" width="144" alt="Visual Hierarchy"></picture></a>
<a href="http://127.0.0.1:4173/t/bento-grid" title="A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/bento-grid-dark.webp"><img src="docs/readme/index/bento-grid-light.webp" width="144" alt="Bento Grid"></picture></a>
<a href="http://127.0.0.1:4173/t/nine-patch" title="Slice an image into nine regions so the corners stay fixed while the edges and center stretch."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/nine-patch-dark.webp"><img src="docs/readme/index/nine-patch-light.webp" width="144" alt="Nine-patch"></picture></a>
<a href="http://127.0.0.1:4173/t/rice-the-design" title="Customize an interface until it feels distinctive and personal, borrowed from Linux ricing."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/rice-the-design-dark.webp"><img src="docs/readme/index/rice-the-design-light.webp" width="144" alt="Rice the Design"></picture></a>

### UX & Flow

How an interface feels to use.

<a href="http://127.0.0.1:4173/t/affordance" title="An affordance is an action an object actually supports, such as click, drag or edit."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/affordance-dark.webp"><img src="docs/readme/index/affordance-light.webp" width="144" alt="Affordance"></picture></a>
<a href="http://127.0.0.1:4173/t/coyote-time" title="Coyote time is a short grace window after a jump input stops being valid, so a late press still counts."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/coyote-time-dark.webp"><img src="docs/readme/index/coyote-time-light.webp" width="144" alt="Coyote Time"></picture></a>
<a href="http://127.0.0.1:4173/t/spatial-flow" title="Navigation that keeps people oriented by moving screens through consistent space."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/spatial-flow-dark.webp"><img src="docs/readme/index/spatial-flow-light.webp" width="144" alt="Spatial Flow"></picture></a>
<a href="http://127.0.0.1:4173/t/sandbox" title="A contained copy of the real thing."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/sandbox-dark.webp"><img src="docs/readme/index/sandbox-light.webp" width="144" alt="Sandbox"></picture></a>

### Shaders

Small programs that decide the color of every pixel.

<a href="http://127.0.0.1:4173/t/shader" title="A small program that runs on the graphics card and decides how a shape looks."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/shader-dark.webp"><img src="docs/readme/index/shader-light.webp" width="144" alt="Shader"></picture></a>
<a href="http://127.0.0.1:4173/t/fresnel-shader" title="Surfaces look brighter or more reflective at glancing angles."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/fresnel-shader-dark.webp"><img src="docs/readme/index/fresnel-shader-light.webp" width="144" alt="Fresnel Shader"></picture></a>
<a href="http://127.0.0.1:4173/t/dithering" title="Trade color depth for a pattern of dots so a small palette reads as a smooth gradient."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/dithering-dark.webp"><img src="docs/readme/index/dithering-light.webp" width="144" alt="Dithering"></picture></a>
<a href="http://127.0.0.1:4173/t/pbr-material" title="Physically based rendering describes a surface by measurable properties like base color, roughness and metalness, so it looks right under any light."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/pbr-material-dark.webp"><img src="docs/readme/index/pbr-material-light.webp" width="144" alt="PBR Material"></picture></a>
<a href="http://127.0.0.1:4173/t/fbm-terrain" title="Layer several octaves of smooth value noise, each at a higher frequency and lower amplitude, to build natural looking height."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/fbm-terrain-dark.webp"><img src="docs/readme/index/fbm-terrain-light.webp" width="144" alt="fBm Terrain"></picture></a>
<a href="http://127.0.0.1:4173/t/toon-cel-shading" title="Quantize the lighting into a few flat shades so a 3D surface reads like a cartoon cel."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/toon-cel-shading-dark.webp"><img src="docs/readme/index/toon-cel-shading-light.webp" width="144" alt="Toon / Cel Shading"></picture></a>
<a href="http://127.0.0.1:4173/t/phong-attenuation" title="Classic ambient plus diffuse plus specular lighting, all multiplied by a distance falloff."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/phong-attenuation-dark.webp"><img src="docs/readme/index/phong-attenuation-light.webp" width="144" alt="Phong + Attenuation"></picture></a>
<a href="http://127.0.0.1:4173/t/cubemap-skybox" title="An environment backdrop stored as six square faces in a samplerCube."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/cubemap-skybox-dark.webp"><img src="docs/readme/index/cubemap-skybox-light.webp" width="144" alt="Cubemap Skybox"></picture></a>

### Visual Styles

Ways to dress an interface.

<a href="http://127.0.0.1:4173/t/glassmorphism" title="Frosted translucent panels that blur what sits behind them, with a thin light border."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/glassmorphism-dark.webp"><img src="docs/readme/index/glassmorphism-light.webp" width="144" alt="Glassmorphism"></picture></a>
<a href="http://127.0.0.1:4173/t/skeuomorphism" title="Digital controls that imitate real objects with texture, highlights and shadows."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/skeuomorphism-dark.webp"><img src="docs/readme/index/skeuomorphism-light.webp" width="144" alt="Skeuomorphism"></picture></a>

### Art Styles

Ways to draw a world.

<a href="http://127.0.0.1:4173/t/isometric" title="Isometric projection shows 3D objects with an orthographic camera and 30 degree axes, so parallel lines stay parallel and size does not change with distance."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/isometric-dark.webp"><img src="docs/readme/index/isometric-light.webp" width="144" alt="Isometric"></picture></a>
<a href="http://127.0.0.1:4173/t/low-poly" title="Illustration or 3D built from a small number of flat shaded triangles."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/low-poly-dark.webp"><img src="docs/readme/index/low-poly-light.webp" width="144" alt="Low Poly"></picture></a>

### Motion

How things get from one place to another.

<a href="http://127.0.0.1:4173/t/spring-physics" title="Animation driven by a simulated spring, set by stiffness and damping instead of a fixed duration."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/spring-physics-dark.webp"><img src="docs/readme/index/spring-physics-light.webp" width="144" alt="Spring Physics"></picture></a>
<a href="http://127.0.0.1:4173/t/easing-curve" title="A curve that describes how an animation's speed changes over time."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/easing-curve-dark.webp"><img src="docs/readme/index/easing-curve-light.webp" width="144" alt="Easing Curve"></picture></a>

<details>
<summary><b>All 23 in words, each with a prompt to copy</b></summary>
<br>

<details>
<summary>Wireframe</summary>
<br>

A rough sketch of a screen that shows layout, content blocks and flow before any visual design. Fidelity runs from lo-fi boxes to near-final hi-fi mockups.

```text
Create a mid-fidelity wireframe of the dashboard screen: grayscale, real labels, no
color, with numbered annotations in reading order. Make the New report button the main
thing on the screen.
```

</details>

<details>
<summary>Visual Hierarchy</summary>
<br>

The order the eye reads a screen, set by size, weight, contrast, color and spacing.

```text
Strengthen the visual hierarchy: make “Launch week” the one dominant headline at 1.6x
the body size and weight 600, with a clear secondary tier, muted metadata and a single
high-contrast primary action. It should pass the squint test.
```

</details>

<details>
<summary>Bento Grid</summary>
<br>

A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box.

```text
Lay the features out as a bento grid: 4 columns with one 2x2, two 1x2, one 2x1 and two
1x1 tiles, 12px gaps and a consistent 16px corner radius. Lead with the 2x2 hero tile
and leave no empty cells.
```

</details>

<details>
<summary>Nine-patch</summary>
<br>

Slice an image into nine regions so the corners stay fixed while the edges and center stretch. It resizes without distorting corners.

```text
Build this panel as a nine-patch: fixed 12px corners, stretchable edges and center, so
it resizes to 240px by 64px without warping its border.
```

</details>

<details>
<summary>Rice the Design</summary>
<br>

Customize an interface until it feels distinctive and personal, borrowed from Linux ricing. Often a terminal UI with a custom palette, glyphs and status line.

```text
Rice the terminal UI: a cohesive palette with #0b1220 background, #e5e7eb text, #3b82f6
accent, #34d399 for success and #fbbf24 for warnings, rounded box-drawing borders, a
segmented status line and a “❯” prompt symbol instead of default ANSI colors.
```

</details>

<details>
<summary>Affordance</summary>
<br>

An affordance is an action an object actually supports, such as click, drag or edit. Signifiers are the perceivable cues, like shadow, border, hover lift, cursor, icon or focus ring, that show where and how to act.

```text
Separate affordance from signifiers. Keep the real affordances: the control can be
clicked, dragged or edited. Add clear signifiers so those actions are discoverable:
border, shadow, hover lift, pointer cursor, icon and focus ring.
```

</details>

<details>
<summary>Coyote Time</summary>
<br>

Coyote time is a short grace window after a jump input stops being valid, so a late press still counts. Named for the cartoon coyote who hangs in the air after running off a cliff. It is not jump buffering, which stores a press made before landing.

```text
Add coyote time: keep accepting the action for 120ms after the user leaves the valid
zone, so near misses still register.
```

</details>

<details>
<summary>Spatial Flow</summary>
<br>

Navigation that keeps people oriented by moving screens through consistent space. Forward pushes the current layer back, going back reverses it.

```text
Use spatial flow: Browse, Detail and Edit sit on layers in depth. Forward pushes the
current layer back, scaling it down by 8% and lifting it 16px, and the next one arrives
from the front. Back reverses the same path. Keep the direction consistent.
```

</details>

<details>
<summary>Sandbox</summary>
<br>

A contained copy of the real thing. You can change any setting and see the result at once, and nothing reaches the live version until you say so. Every page in this guide is a small sandbox.

```text
Build a sandbox where I can try changes to the button: text “Buy now”, color #2563eb,
8px corners and 18px side padding. Edit a private copy with sample data, show the result
at once, and change the live version only when I press Publish. Add a Reset that puts
the copy back.
```

</details>

<details>
<summary>Shader</summary>
<br>

A small program that runs on the graphics card and decides how a shape looks. The vertex shader puts every corner of the shape in its place, then the fragment shader gives every pixel its color. With another shader, the same model turns from real to cartoon.

```text
Write GLSL 410 shaders for a small 3D scene, with one vertex and fragment shader pair
per object. Give the models Phong lighting from one warm sun: ambient, diffuse and
specular. Make the ground a flat grid that the vertex shader lifts into hills with fBm
noise, colored by height from deep water to snow. Fill the sky with a cubemap, sampled
with the view direction and drawn behind everything else. Pass in the matrices, the
camera position and the sun as uniforms.
```

</details>

<details>
<summary>Fresnel Shader</summary>
<br>

Surfaces look brighter or more reflective at glancing angles. It drives rim light, glass edges and holographic glows.

```text
Add a Fresnel rim effect: pow(1.0 - dot(normal, viewDir), 3.0) mixed into the emissive
color, from a #1d4ed8 base to a #bfdbfe rim, with a power uniform I can tweak.
```

</details>

<details>
<summary>Dithering</summary>
<br>

Trade color depth for a pattern of dots so a small palette reads as a smooth gradient. Ordered Bayer dithering gives the retro look.

```text
Apply ordered Bayer 4x4 dithering to the final color with 4 levels per channel in a
palette built from #8ce6ff, drawn in 3px cells and scaled with nearest neighbor so
pixels stay crisp.
```

</details>

<details>
<summary>PBR Material</summary>
<br>

Physically based rendering describes a surface by measurable properties like base color, roughness and metalness, so it looks right under any light.

```text
Use a PBR material: base color #2563eb, roughness 0.35, metalness 0.90, lit by an HDRI
environment map. It should read as satin metal.
```

</details>

<details>
<summary>fBm Terrain</summary>
<br>

Layer several octaves of smooth value noise, each at a higher frequency and lower amplitude, to build natural looking height. The shader displaces vertices by it, gets normals from the height gradient with finite differences, and colors six biome bands: deep water, shallow water, sand, grass, rock and snow.

```text
Write a GLSL 410 fBm terrain shader: 6 octaves of 2D value noise with Hermite smoothing
f*f*(3.0-2.0*f) at frequency 0.020, displace vertices by the height times 30, compute
normals from finite differences of the height field, and color by six biome bands from
deep water to snow, after spreading the 0 to 1 height with smoothstep(0.2, 0.8, h) so
every band shows.
```

</details>

<details>
<summary>Toon / Cel Shading</summary>
<br>

Quantize the lighting into a few flat shades so a 3D surface reads like a cartoon cel. The shader snaps the diffuse light to steps, adds a stepped specular highlight and a Fresnel-style rim light from 1 - dot(V, N), then applies gamma correction.

```text
Write a toon shader in GLSL 410: snap the diffuse term to 3 flat shades with
min(floor(ndl * 3.0), 2.0) / 2.0, add a stepped specular highlight on the lit side only,
add a rim light where 1.0 - dot(V, N) passes 0.70, then apply gamma correction. Use a
#c84a32 base color and a light at 40°.
```

</details>

<details>
<summary>Phong + Attenuation</summary>
<br>

Classic ambient plus diffuse plus specular lighting, all multiplied by a distance falloff. Attenuation is 1 / (constant + linear * d + quadratic * d^2), so a light gets dimmer the farther it is from the surface.

```text
Write a Phong fragment shader: ambient + diffuse + specular, with the specular scaled by
dot(N, L) too so the dark side never shines, all multiplied by attenuation 1.0 / (1.00 +
0.09 * d + 0.032 * d * d), with a shininess uniform set to 32 and a point light position
uniform 4.0 units away.
```

</details>

<details>
<summary>Cubemap Skybox</summary>
<br>

An environment backdrop stored as six square faces in a samplerCube. The shader samples it with the view direction, so wherever the camera looks it finds the matching face and spot.

```text
Render a cubemap skybox: load six dusk sky face images into a samplerCube, draw a unit
cube around the camera by taking the camera's position out of the view matrix, and
sample the cubemap with the view direction in the fragment shader. Set the field of view
to 60°.
```

</details>

<details>
<summary>Glassmorphism</summary>
<br>

Frosted translucent panels that blur what sits behind them, with a thin light border. Depth comes from blur, not heavy shadow.

```text
Use glassmorphism: 16px backdrop blur, 18% white fill, 1px light border and a soft
shadow over a vivid gradient. Set dark text on it and keep its contrast at least 4.5 to
1.
```

</details>

<details>
<summary>Skeuomorphism</summary>
<br>

Digital controls that imitate real objects with texture, highlights and shadows.

```text
Style the controls as skeuomorphic plastic at 100% realism: beveled gradient, inner
highlight and soft drop shadow lit from above, and a physical pressed state that sinks
2px.
```

</details>

<details>
<summary>Isometric</summary>
<br>

Isometric projection shows 3D objects with an orthographic camera and 30 degree axes, so parallel lines stay parallel and size does not change with distance. Common in games and diagrams.

```text
Illustrate a 4 by 4 block scene in #3b82f6 with these floors, row by row: 1 3 1 3, 4 2 4
2, 3 1 3 1, 2 4 2 4. Make each floor 1.0x the usual height. Use isometric projection: 30
degree axes, no perspective, flat colors with three tones per cube and a soft ground
shadow.
```

</details>

<details>
<summary>Low Poly</summary>
<br>

Illustration or 3D built from a small number of flat shaded triangles.

```text
Render in a low poly style: about 80 flat shaded triangles per shape, corners pushed
around by 12%, a limited gradient palette built from #3b82f6 and no textures.
```

</details>

<details>
<summary>Spring Physics</summary>
<br>

Animation driven by a simulated spring, set by stiffness and damping instead of a fixed duration. It stays interruptible and feels natural.

```text
Animate with a spring: stiffness 180, damping 14, mass 1.0. Expect about 15% overshoot
and a settle time near 0.65s. Allow interruption and carry velocity over.
```

</details>

<details>
<summary>Easing Curve</summary>
<br>

A curve that describes how an animation's speed changes over time. Ease-out starts fast and settles, which suits things entering.

```text
Use an ease-out easing curve, cubic-bezier(0.00, 0.00, 0.58, 1.00), over 200ms. Use the
same curve everywhere this movement appears, and skip it when the user asks for reduced
motion.
```

</details>

</details>
<!-- /index -->

## Start it

You need [Node.js](https://nodejs.org) 24.15 or newer.

```bash
git clone https://github.com/Chunky83/fieldguide.git
cd fieldguide
npm install
npm run dev
```

Now open <http://127.0.0.1:4173>. Each term has its own page at `/t/<id>`, for example `/t/fbm-terrain`. Drag any slider, or press **Shuffle** and see what the prompt makes of it. Below the sandbox it says when to use the look, when not to, and which terms are related.

## Add your own

Is a look missing? A new term takes five steps, and [CONTRIBUTING.md](CONTRIBUTING.md) walks you through them. It also lists the [terms that wait for a page](CONTRIBUTING.md#terms-that-wait-for-a-page). If you only have the name, [open an issue](../../issues/new) with it.

## Credits

The scene on the Shader page is rebuilt from Dennis's computer graphics final, and so are the shaders behind fBm Terrain, Toon / Cel Shading, Phong + Attenuation and Cubemap Skybox. [How it all works](CONTRIBUTING.md#the-3d-scene)

The monkey is Suzanne, the test model that comes with Blender.

## License

[MIT](LICENSE). Use it, change it and share it, in paid work too. Just keep the license text with it.
