# FieldGuide

**Name the look, see the math, prompt the build.**

FieldGuide is a visual dictionary for UI, motion, shaders and 3D. Every term has its own small sandbox. Change a setting, and the demo and the prompt change together, so the prompt you copy describes what you see. Some pages have a second tab, with a drawing to play with. Every page ends with its sources, for when you want to read further.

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

**Skeuomorphism.** Parts of a screen that look like real objects, drawn with texture, shine and shadows.

</details>

<details name="look">
<summary>A pattern of dots that makes a few colors look like many</summary>
<br>

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/dithering-dark.webp"><img src="docs/readme/index/dithering-light.webp" width="144" alt="Dithering"></picture>

**Dithering.** Pixels of two shades sit close together, and your eye sees a shade in between. That is where the retro look comes from.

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
47 terms in 6 categories. Point at a picture to read what it means. Once you have [started the app](#start-it), a click opens its page.

### UI

How a screen is laid out, and what the eye finds first.

<a href="http://127.0.0.1:4173/t/wireframe" title="A rough sketch of a screen that shows what goes where, before anyone picks colors or fonts."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/wireframe-dark.webp"><img src="docs/readme/index/wireframe-light.webp" width="144" alt="Wireframe"></picture></a>
<a href="http://127.0.0.1:4173/t/visual-hierarchy" title="The order in which the eye reads a screen: what you see first, what comes next, what can wait."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/visual-hierarchy-dark.webp"><img src="docs/readme/index/visual-hierarchy-light.webp" width="144" alt="Visual Hierarchy"></picture></a>
<a href="http://127.0.0.1:4173/t/bento-grid" title="A modular layout of rounded tiles in mixed sizes, each holding one idea, packed tightly like a bento box."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/bento-grid-dark.webp"><img src="docs/readme/index/bento-grid-light.webp" width="144" alt="Bento Grid"></picture></a>
<a href="http://127.0.0.1:4173/t/nine-patch" title="A picture for a button, a panel or a chat bubble that can grow to any size without stretching its corners."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/nine-patch-dark.webp"><img src="docs/readme/index/nine-patch-light.webp" width="144" alt="Nine-patch"></picture></a>
<a href="http://127.0.0.1:4173/t/rice-the-design" title="Restyle a plain tool until it feels like your own: its colors, borders, symbols, even the line that shows its status."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/rice-the-design-dark.webp"><img src="docs/readme/index/rice-the-design-light.webp" width="144" alt="Rice the Design"></picture></a>
<a href="http://127.0.0.1:4173/t/type-scale" title="A short list of font sizes for a whole design, so that every heading and label looks related."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/type-scale-dark.webp"><img src="docs/readme/index/type-scale-light.webp" width="144" alt="Type Scale"></picture></a>
<a href="http://127.0.0.1:4173/t/skeleton-screen" title="Gray shapes in the layout of the content, shown while it loads."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/skeleton-screen-dark.webp"><img src="docs/readme/index/skeleton-screen-light.webp" width="144" alt="Skeleton Screen"></picture></a>
<a href="http://127.0.0.1:4173/t/empty-state" title="What a screen shows when it has nothing to list."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/empty-state-dark.webp"><img src="docs/readme/index/empty-state-light.webp" width="144" alt="Empty State"></picture></a>

### UX & Flow

How an interface feels to use.

<a href="http://127.0.0.1:4173/t/affordance" title="What you can really do with a thing, such as click it, drag it or edit it."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/affordance-dark.webp"><img src="docs/readme/index/affordance-light.webp" width="144" alt="Affordance"></picture></a>
<a href="http://127.0.0.1:4173/t/coyote-time" title="In a game you run off a ledge, press jump a moment too late, and still jump."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/coyote-time-dark.webp"><img src="docs/readme/index/coyote-time-light.webp" width="144" alt="Coyote Time"></picture></a>
<a href="http://127.0.0.1:4173/t/spatial-flow" title="Moving between screens feels like moving through one real space, so you do not lose your place."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/spatial-flow-dark.webp"><img src="docs/readme/index/spatial-flow-light.webp" width="144" alt="Spatial Flow"></picture></a>
<a href="http://127.0.0.1:4173/t/sandbox" title="A contained copy of the real thing."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/sandbox-dark.webp"><img src="docs/readme/index/sandbox-light.webp" width="144" alt="Sandbox"></picture></a>
<a href="http://127.0.0.1:4173/t/input-buffering" title="A press that comes a moment too early still counts."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/input-buffering-dark.webp"><img src="docs/readme/index/input-buffering-light.webp" width="144" alt="Input Buffering"></picture></a>
<a href="http://127.0.0.1:4173/t/optimistic-ui" title="The interface shows the result of an action at once, before the server has answered."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/optimistic-ui-dark.webp"><img src="docs/readme/index/optimistic-ui-light.webp" width="144" alt="Optimistic UI"></picture></a>
<a href="http://127.0.0.1:4173/t/progressive-disclosure" title="Show the few options most people need first, and keep the rest one step away."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/progressive-disclosure-dark.webp"><img src="docs/readme/index/progressive-disclosure-light.webp" width="144" alt="Progressive Disclosure"></picture></a>
<a href="http://127.0.0.1:4173/t/hitstop" title="In a game, the action stops for a tiny moment when something is hit, then goes on."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/hitstop-dark.webp"><img src="docs/readme/index/hitstop-light.webp" width="144" alt="Hitstop"></picture></a>
<a href="http://127.0.0.1:4173/t/information-scent" title="How strongly a link or a sign hints that the thing you want is behind it."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/information-scent-dark.webp"><img src="docs/readme/index/information-scent-light.webp" width="144" alt="Information Scent"></picture></a>
<a href="http://127.0.0.1:4173/t/graceful-degradation" title="When one part breaks, the rest carries on in a simpler way instead of stopping."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/graceful-degradation-dark.webp"><img src="docs/readme/index/graceful-degradation-light.webp" width="144" alt="Graceful Degradation"></picture></a>
<a href="http://127.0.0.1:4173/t/perceived-latency" title="How long a wait feels."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/perceived-latency-dark.webp"><img src="docs/readme/index/perceived-latency-light.webp" width="144" alt="Perceived Latency"></picture></a>

### Shaders

Small programs that decide the color of every pixel.

<a href="http://127.0.0.1:4173/t/shader" title="A small program that runs on the graphics card and decides how a shape looks."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/shader-dark.webp"><img src="docs/readme/index/shader-light.webp" width="144" alt="Shader"></picture></a>
<a href="http://127.0.0.1:4173/t/fresnel-shader" title="A shape glows at its rim and stays plain where it faces you, like a force field or a hologram."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/fresnel-shader-dark.webp"><img src="docs/readme/index/fresnel-shader-light.webp" width="144" alt="Fresnel Shader"></picture></a>
<a href="http://127.0.0.1:4173/t/dithering" title="A picture has only a few colors, yet light fades into dark without hard stripes."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/dithering-dark.webp"><img src="docs/readme/index/dithering-light.webp" width="144" alt="Dithering"></picture></a>
<a href="http://127.0.0.1:4173/t/pbr-material" title="Physically based rendering describes a surface by a few properties modeled on real materials, like base color, roughness and metalness, so it looks right under any light."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/pbr-material-dark.webp"><img src="docs/readme/index/pbr-material-light.webp" width="144" alt="PBR Material"></picture></a>
<a href="http://127.0.0.1:4173/t/normal-mapping" title="A smooth surface seems to have dents and ridges that catch the light."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/normal-mapping-dark.webp"><img src="docs/readme/index/normal-mapping-light.webp" width="144" alt="Normal Mapping"></picture></a>
<a href="http://127.0.0.1:4173/t/ambient-occlusion" title="Darkens creases, corners and contact points, because nearby surfaces block part of the surrounding light there."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/ambient-occlusion-dark.webp"><img src="docs/readme/index/ambient-occlusion-light.webp" width="144" alt="Ambient Occlusion"></picture></a>
<a href="http://127.0.0.1:4173/t/specular-occlusion" title="Grooves in shiny things stop glowing with light that cannot get in."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/specular-occlusion-dark.webp"><img src="docs/readme/index/specular-occlusion-light.webp" width="144" alt="Specular Occlusion"></picture></a>
<a href="http://127.0.0.1:4173/t/bloom" title="Bright parts of the picture spill a soft glow over what is around them, the way a camera lens or the eye does with strong light."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/bloom-dark.webp"><img src="docs/readme/index/bloom-light.webp" width="144" alt="Bloom"></picture></a>
<a href="http://127.0.0.1:4173/t/fbm-terrain" title="Hills that look natural, though nobody shaped them by hand."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/fbm-terrain-dark.webp"><img src="docs/readme/index/fbm-terrain-light.webp" width="144" alt="fBm Terrain"></picture></a>
<a href="http://127.0.0.1:4173/t/toon-cel-shading" title="A 3D shape that looks like a cel, a painted sheet from a hand-drawn cartoon."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/toon-cel-shading-dark.webp"><img src="docs/readme/index/toon-cel-shading-light.webp" width="144" alt="Toon / Cel Shading"></picture></a>
<a href="http://127.0.0.1:4173/t/phong-attenuation" title="A shape near a lamp gets a bright side and a small shiny spot, and dims as the lamp moves away."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/phong-attenuation-dark.webp"><img src="docs/readme/index/phong-attenuation-light.webp" width="144" alt="Phong + Attenuation"></picture></a>
<a href="http://127.0.0.1:4173/t/cubemap-skybox" title="The sky and far scenery are all around you and never come closer."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/cubemap-skybox-dark.webp"><img src="docs/readme/index/cubemap-skybox-light.webp" width="144" alt="Cubemap Skybox"></picture></a>

### Visual Styles

Ways to dress an interface.

<a href="http://127.0.0.1:4173/t/glassmorphism" title="Frosted translucent panels that blur what sits behind them, with a thin light border."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/glassmorphism-dark.webp"><img src="docs/readme/index/glassmorphism-light.webp" width="144" alt="Glassmorphism"></picture></a>
<a href="http://127.0.0.1:4173/t/skeuomorphism" title="Buttons and other parts of a screen that look like real objects, for example a metal switch or a paper notebook."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/skeuomorphism-dark.webp"><img src="docs/readme/index/skeuomorphism-light.webp" width="144" alt="Skeuomorphism"></picture></a>
<a href="http://127.0.0.1:4173/t/neumorphism" title="Buttons and panels look softly pushed out of the background or pressed into it."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/neumorphism-dark.webp"><img src="docs/readme/index/neumorphism-light.webp" width="144" alt="Neumorphism"></picture></a>
<a href="http://127.0.0.1:4173/t/neo-brutalism" title="Thick black outlines, flat bright colors and hard shadows with no blur."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/neo-brutalism-dark.webp"><img src="docs/readme/index/neo-brutalism-light.webp" width="144" alt="Neo-brutalism"></picture></a>
<a href="http://127.0.0.1:4173/t/mesh-gradient" title="Soft clouds of color that melt into each other, like colored light on a wall."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/mesh-gradient-dark.webp"><img src="docs/readme/index/mesh-gradient-light.webp" width="144" alt="Mesh Gradient"></picture></a>

### Art Styles

Ways to draw a world.

<a href="http://127.0.0.1:4173/t/isometric" title="3D objects seen from above and from a corner, as in many diagrams and games."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/isometric-dark.webp"><img src="docs/readme/index/isometric-light.webp" width="144" alt="Isometric"></picture></a>
<a href="http://127.0.0.1:4173/t/low-poly" title="Pictures and 3D shapes that look cut like a diamond or folded from paper."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/low-poly-dark.webp"><img src="docs/readme/index/low-poly-light.webp" width="144" alt="Low Poly"></picture></a>
<a href="http://127.0.0.1:4173/t/voxel" title="In voxel art, things look built from small cubes, like toy blocks."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/voxel-dark.webp"><img src="docs/readme/index/voxel-light.webp" width="144" alt="Voxel"></picture></a>
<a href="http://127.0.0.1:4173/t/pixel-art" title="Pictures built from few, visible pixels and a short list of colors."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/pixel-art-dark.webp"><img src="docs/readme/index/pixel-art-light.webp" width="144" alt="Pixel Art"></picture></a>
<a href="http://127.0.0.1:4173/t/halftone" title="A picture made of evenly spaced dots, the way newspapers print photos."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/halftone-dark.webp"><img src="docs/readme/index/halftone-light.webp" width="144" alt="Halftone"></picture></a>

### Motion

How things get from one place to another.

<a href="http://127.0.0.1:4173/t/spring-physics" title="Things move as if a metal spring pulled them into place, often with a small bounce."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/spring-physics-dark.webp"><img src="docs/readme/index/spring-physics-light.webp" width="144" alt="Spring Physics"></picture></a>
<a href="http://127.0.0.1:4173/t/easing-curve" title="How a movement speeds up and slows down on its way, drawn as a curve: steep is fast, flat is slow."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/easing-curve-dark.webp"><img src="docs/readme/index/easing-curve-light.webp" width="144" alt="Easing Curve"></picture></a>
<a href="http://127.0.0.1:4173/t/stagger" title="Items animate one after another, or in waves, instead of all at once."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/stagger-dark.webp"><img src="docs/readme/index/stagger-light.webp" width="144" alt="Stagger"></picture></a>
<a href="http://127.0.0.1:4173/t/squash-and-stretch" title="A moving shape stretches along its path when it is fast and squashes flat when it hits something, so it feels soft and alive instead of stiff."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/squash-and-stretch-dark.webp"><img src="docs/readme/index/squash-and-stretch-light.webp" width="144" alt="Squash and Stretch"></picture></a>
<a href="http://127.0.0.1:4173/t/parallax" title="As you scroll or move the view, things in front slide by fast and things at the back move slowly, as seen from a train window."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/parallax-dark.webp"><img src="docs/readme/index/parallax-light.webp" width="144" alt="Parallax"></picture></a>
<a href="http://127.0.0.1:4173/t/impact-frame" title="In a cartoon or a game, one drawing that looks very different from all the others, often plain black and white."><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/index/impact-frame-dark.webp"><img src="docs/readme/index/impact-frame-light.webp" width="144" alt="Impact Frame"></picture></a>

<details>
<summary><b>All 47 in words, each with a prompt to copy</b></summary>
<br>

<details>
<summary>Wireframe</summary>
<br>

A rough sketch of a screen that shows what goes where, before anyone picks colors or fonts. It can be plain boxes (lo-fi, short for low fidelity) or gray with real labels. Add the final colors and fonts, and it is a mockup.

```text
Create a mid-fidelity wireframe of the dashboard screen: grayscale, real labels, no
color, with numbered annotations in reading order. Make the New report button the main
thing on the screen.
```

</details>

<details>
<summary>Visual Hierarchy</summary>
<br>

The order in which the eye reads a screen: what you see first, what comes next, what can wait. It is set by size, weight (how bold the letters are), contrast, color and spacing.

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

A picture for a button, a panel or a chat bubble that can grow to any size without stretching its corners. It is cut into nine parts: the four corners keep their size and shape, and only the edges and the middle stretch.

```text
Build this panel as a nine-patch: fixed 12px corners, stretchable edges and center, so
it resizes to 240px by 64px without warping its border.
```

</details>

<details>
<summary>Rice the Design</summary>
<br>

Restyle a plain tool until it feels like your own: its colors, borders, symbols, even the line that shows its status. Often it is a terminal, the window where you type commands. Linux users call this ricing.

```text
Rice the terminal UI: a cohesive palette with #0b1220 background, #e5e7eb text, #3b82f6
accent, #34d399 for success and #fbbf24 for warnings, rounded box-drawing borders, a
segmented status line and a “❯” prompt symbol instead of default ANSI colors.
```

</details>

<details>
<summary>Type Scale</summary>
<br>

A short list of font sizes for a whole design, so that every heading and label looks related. In a modular scale you start at the size of normal text, the base, and multiply by the same number, the ratio, for each step up.

```text
Set the type on a modular scale: base 16px, ratio 1.25 (a major third), 4 steps above
body and one below: 39 / 31 / 25 / 20 / 16 / 13 px, rounded to whole pixels. Use only
these sizes.
```

</details>

<details>
<summary>Skeleton Screen</summary>
<br>

Gray shapes in the layout of the content, shown while it loads. The page keeps its shape, so nothing jumps when the real content arrives.

```text
While the content loads, show a skeleton screen: gray placeholders that match the
content’s layout line for line, including its 2 lines of text, with a shimmer sweeping
across, for loads of about 1.5 s. Swap in the real content in place, so nothing shifts.
Skip the skeleton when the wait is under a second. Stop the movement for people who ask
for reduced motion.
```

</details>

<details>
<summary>Empty State</summary>
<br>

What a screen shows when it has nothing to list. A good one says why it is empty, what will appear here, and the next step, if there is one.

```text
Design the empty state for a first-time user: a headline that says nothing has been
created yet, a small line illustration, one line that says what will appear here, and
one primary button for the next step (“New project”). Write it in a plain voice, in
sentence case with no exclamation marks. Center it in the empty area, and never show it
while the data is still loading.
```

</details>

<details>
<summary>Affordance</summary>
<br>

What you can really do with a thing, such as click it, drag it or edit it. The cues that show it, like a shadow, a border or a cursor that turns into a hand, are called signifiers. Without them the action still works, but people may miss it.

```text
Separate affordance from signifiers. Keep the real affordances: the control can be
clicked, dragged or edited. Add clear signifiers so those actions are discoverable:
border, shadow, hover lift, pointer cursor, icon and focus ring.
```

</details>

<details>
<summary>Coyote Time</summary>
<br>

In a game you run off a ledge, press jump a moment too late, and still jump. That short extra time is named for the cartoon coyote who hangs in the air before he falls. Input buffering is the other side: it remembers a press that comes too early.

```text
Add coyote time: keep accepting the action for 120ms after the user leaves the valid
zone, so near misses still register.
```

</details>

<details>
<summary>Spatial Flow</summary>
<br>

Moving between screens feels like moving through one real space, so you do not lose your place. Open something, and the new screen comes to the front while the old one moves behind it. Go back, and the same move runs in reverse.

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
<summary>Input Buffering</summary>
<br>

A press that comes a moment too early still counts. The game remembers it for a short time and acts on it as soon as it can, such as a jump pressed just before landing.

```text
Add input buffering to the jump: remember a jump press for 120ms. If the character lands
within that time, jump on the first frame on the ground. Forget the press once that time
has passed, or once it has been used.
```

</details>

<details>
<summary>Optimistic UI</summary>
<br>

The interface shows the result of an action at once, before the server has answered. If the server says no, it takes the change back and says why.

```text
Make this update optimistic: show the change the moment it is pressed, without waiting
for the server (about 1.2 s here). Mark it as unsaved until the answer arrives. If the
request fails, put the old state back, say what went wrong next to the item, and offer
Try again. Never do this for payments or anything that cannot be taken back.
```

</details>

<details>
<summary>Progressive Disclosure</summary>
<br>

Show the few options most people need first, and keep the rest one step away. The screen stays simple without taking any power away.

```text
Use progressive disclosure on this form: show the 3 options most people change, and put
the other 7 behind an “Advanced” section that opens in place, with a one-line summary of
their current values while it is closed. Nothing required or risky may be hidden.
```

</details>

<details>
<summary>Hitstop</summary>
<br>

In a game, the action stops for a tiny moment when something is hit, then goes on. That short stop makes the hit feel heavy.

```text
Add hitstop to the hits in this game, which runs at 60 frames a second. The moment a hit
lands, freeze the attacker and the target for 60 ms (about 4 frames) on a light hit and
160 ms (about 10 frames) on a heavy one. Then carry on at full speed. Everything around
them keeps moving. Shake the one who is hit a little, side to side, while it is frozen.
Remember a button pressed during the stop, so that no press is lost.
```

</details>

<details>
<summary>Information Scent</summary>
<br>

How strongly a link or a sign hints that the thing you want is behind it. People tend to follow the strongest hint, a bit like a dog follows a smell to food.

```text
Give the links of this help center a strong information scent. Name each one after what
people find behind it, in the words they would use, like “Returns and refunds” and not
“Solutions”. Put the word that matters first, and repeat it in the heading of the page
behind the link. Put one line under each link that names what is behind it, like “Send
shoes back, swap a size, or get your money back.” Then test it: someone who wants to
send shoes back must see where to click at a glance.
```

</details>

<details>
<summary>Graceful Degradation</summary>
<br>

When one part breaks, the rest carries on in a simpler way instead of stopping. You lose the extras, but you can still do the main thing you came for.

```text
Build this restaurant page with graceful degradation. Load every part on its own, so
that one failure never takes the others down. When a part fails, put something simpler
in its place that does the same job, and say in a few words what is missing. Right now
the booking form and the map are down. For the booking form, show the phone number and
until when someone answers. For the map, show the address and a button that copies it.
Never show old data as if it were new.
```

</details>

<details>
<summary>Perceived Latency</summary>
<br>

How long a wait feels. What you see and do in the meantime can make it feel shorter or longer than it really is. Latency is another word for the wait.

```text
Lower the perceived latency of this flight search. The real wait is about 3.0 s and
cannot get shorter. Answer the press within 0.1 seconds: the button changes to
“Searching…”. Show a progress bar that counts the airlines that have answered. It must
never run ahead of the real work. Add each flight the moment it arrives, below the
others so that nothing jumps, and let people pick it right away. If the search fails,
take the waiting sign away, say so, and offer Try again.
```

</details>

<details>
<summary>Shader</summary>
<br>

A small program that runs on the graphics card and decides how a shape looks. The vertex shader puts every corner of the shape in its place, then the fragment shader gives every pixel its color. With another shader, the same model turns from real to cartoon.

```text
Write GLSL shaders for a small 3D scene, with one vertex and fragment shader pair per
object. Give the models Phong lighting from one warm sun: ambient, diffuse and specular.
Make the ground a flat grid that the vertex shader lifts into hills with fBm noise,
colored by height from deep water to snow. Fill the sky with a cubemap, sampled with the
view direction and drawn behind everything else. Pass in the matrices, the camera
position and the sun as uniforms.
```

</details>

<details>
<summary>Fresnel Shader</summary>
<br>

A shape glows at its rim and stays plain where it faces you, like a force field or a hologram. The more the surface turns away from you, the stronger the glow. Water does the same with reflections: a lake is clear at your feet and a mirror far out.

```text
Add a Fresnel rim effect: pow(1.0 - dot(normal, viewDir), 3.0) mixed into the emissive
color, from a #1d4ed8 base to a #bfdbfe rim, with a power uniform I can tweak.
```

</details>

<details>
<summary>Dithering</summary>
<br>

A picture has only a few colors, yet light fades into dark without hard stripes. Pixels of two shades are mixed in a fine pattern, and your eye sees a shade in between. Ordered Bayer dithering repeats one small pattern, which gives the retro look.

```text
Apply ordered Bayer 4x4 dithering to the final color with 4 shades in a palette built
from #8ce6ff, drawn in 3px cells and scaled with nearest neighbor so pixels stay crisp.
```

</details>

<details>
<summary>PBR Material</summary>
<br>

Physically based rendering describes a surface by a few properties modeled on real materials, like base color, roughness and metalness, so it looks right under any light.

```text
Use a PBR material: base color #2563eb, roughness 0.35, metalness 0.90, lit by an HDRI
environment map. It should read as satin metal.
```

</details>

<details>
<summary>Normal Mapping</summary>
<br>

A smooth surface seems to have dents and ridges that catch the light. A picture laid over it, the normal map, stores the normal of each spot: the direction it seems to face. The shape itself does not change, so its outline stays smooth.

```text
Add a tangent-space normal map of bricks, tiled 3 times, at strength 1.0, lit from the
top right (45°), so the relief catches the light. Keep the mesh itself smooth: the
detail comes from lighting only.
```

</details>

<details>
<summary>Ambient Occlusion</summary>
<br>

Darkens creases, corners and contact points, because nearby surfaces block part of the surrounding light there. It is what makes an object sit on the ground instead of floating above it.

```text
Add ambient occlusion: darken creases and contact points by up to 80%, counting surfaces
within 1.0 units, with 24 rays per point, averaged with neighboring points so it stays
smooth. Apply it to the ambient light only.
```

</details>

<details>
<summary>Specular Occlusion</summary>
<br>

Grooves in shiny things stop glowing with light that cannot get in. Ambient occlusion darkens soft light in corners, the same from every angle. Specular occlusion darkens reflections, so it also depends on your viewing angle and how smooth the surface is.

```text
Render a metal model with deep grooves, at roughness 0.10, lit by an environment map.
Show three copies side by side, all from the same angle: one with no occlusion, one with
the reflected environment multiplied by the baked ambient occlusion, and one with it
multiplied by specular occlusion, which is saturate(pow(NdotV + ao, exp2(-16 * alpha -
1)) - 1 + ao), where alpha is the roughness squared and ao is the baked ambient
occlusion at 100% strength. In the third copy, a spot with half of its surroundings
blocked should keep 70% of its reflection facing you and 34% seen 80° from facing. Leave
the highlights of direct lights as they are.
```

</details>

<details>
<summary>Bloom</summary>
<br>

Bright parts of the picture spill a soft glow over what is around them, the way a camera lens or the eye does with strong light. It is added after the scene is drawn: keep the bright pixels, blur them, add them back.

```text
Add bloom as a post-process: take everything brighter than 0.90 (where 1.0 is white)
with a soft knee, blur it with a spread of 4 on a scale of 1 to 8, and add it back at
1.2 times strength. Only light sources and hot highlights may glow; matte surfaces stay
crisp.
```

</details>

<details>
<summary>fBm Terrain</summary>
<br>

Hills that look natural, though nobody shaped them by hand. fBm adds up layers of noise, meaning smooth random bumps, and each layer, or octave, is finer and lower than the one before. The sum lifts the ground and sets its color, from deep water up to snow.

```text
Write a GLSL fBm terrain shader: 6 octaves of 2D value noise with Hermite smoothing
f*f*(3.0-2.0*f) at frequency 0.020, displace vertices by the height times 30, compute
normals from finite differences of the height field, and color by six biome bands from
deep water to snow, after spreading the 0 to 1 height with smoothstep(0.2, 0.8, h) so
every band shows.
```

</details>

<details>
<summary>Toon / Cel Shading</summary>
<br>

A 3D shape that looks like a cel, a painted sheet from a hand-drawn cartoon. The light on it snaps to a few flat shades with hard edges, where real light fades smoothly. A hard highlight and a bright rim along the outline often go on top.

```text
Write a toon shader in GLSL: snap the diffuse term to 3 flat shades with min(floor(ndl *
3.0), 2.0) / 2.0, add a stepped specular highlight on the lit side only, add a rim light
where 1.0 - dot(V, N) passes 0.70, then apply gamma correction. Use a #c84a32 base color
and a light at 40°.
```

</details>

<details>
<summary>Phong + Attenuation</summary>
<br>

A shape near a lamp gets a bright side and a small shiny spot, and dims as the lamp moves away. Phong lighting is the classic recipe: a faint light all over, plus the bright side, plus the shiny spot. Attenuation is the dimming with distance.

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

The sky and far scenery are all around you and never come closer. They are six square pictures, together called a cubemap, on the inside of a box around the camera. That box is the skybox, and the direction you look in picks the spot you see.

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

Buttons and other parts of a screen that look like real objects, for example a metal switch or a paper notebook. The look comes from drawn texture, shine and shadows.

```text
Style the controls as skeuomorphic plastic at 100% realism: beveled gradient, inner
highlight and soft drop shadow lit from above, and a physical pressed state that sinks
2px.
```

</details>

<details>
<summary>Neumorphism</summary>
<br>

Buttons and panels look softly pushed out of the background or pressed into it. They have the same color as the background, so two soft shadows draw their shape: one lighter and one darker than the background, on opposite sides.

```text
Use neumorphism (soft UI): shapes in the surface color #e0e5ec, each with a light shadow
(#ffffff) toward the top left and a dark one (#a7b5c9) toward the bottom right, 8px away
and 16px soft, at 18% strength (points of HSL lightness from the surface, up to white or
black), with flat faces. On small parts like switches, use a shorter distance and less
blur. Keep text and icons at 4.5 to 1, and give every control a visible label or icon,
because the edges alone are too faint.
```

</details>

<details>
<summary>Neo-brutalism</summary>
<br>

Thick black outlines, flat bright colors and hard shadows with no blur. It looks bold and a little rough on purpose, the opposite of soft, polished screens.

```text
Use neo-brutalism: 3px black outlines, flat lemon yellow, hot pink and sky blue fills,
hard 6px shadows to the lower right with no blur, 8px corners, and bold plain type, with
one sticker tilted a few degrees. A pressed button moves into its shadow.
```

</details>

<details>
<summary>Mesh Gradient</summary>
<br>

Soft clouds of color that melt into each other, like colored light on a wall. Each color sits at its own point and blends into the others on all sides, while the usual linear gradient changes color along one straight line.

```text
Use a mesh gradient as the background: #ff6b6b at the top left, #ffd166 at the top
right, #4d96ff at the bottom left and #b388ff at the bottom right, blended softly in
every direction (softness 60%, where 0% keeps separate patches and 100% melts them
together). Keep text on it at 4.5 to 1 at its weakest spot.
```

</details>

<details>
<summary>Isometric</summary>
<br>

3D objects seen from above and from a corner, as in many diagrams and games. Nothing gets smaller with distance: a block at the back is as big as one in front. Upright edges stay upright and the others slant at 30 degrees, or a bit less.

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

Pictures and 3D shapes that look cut like a diamond or folded from paper. They are built from a small number of flat triangles, each in a single color, so every edge shows. Poly is short for polygon, a flat shape with straight sides.

```text
Render in a low poly style: about 80 flat shaded triangles per shape, corners pushed
around by 12%, a limited gradient palette built from #3b82f6 and no textures.
```

</details>

<details>
<summary>Voxel</summary>
<br>

In voxel art, things look built from small cubes, like toy blocks. Each cube shows one voxel, the 3D version of a pixel: a single cell of a grid that has depth too. The finer the grid, the less blocky it looks.

```text
Build the model from voxels: cubes on a grid of 16 by 16 by 16 cells, each in one flat
color from a small palette, with a gap of 5% of a cell between the cubes and creases
darkened a little. Keep every edge on the grid: no smoothing, no bevels, no turned
cubes.
```

</details>

<details>
<summary>Pixel Art</summary>
<br>

Pictures built from few, visible pixels and a short list of colors. Every pixel is placed on purpose, and the picture is scaled up with hard edges, never blurred.

```text
Draw it as pixel art on a grid 48 pixels wide, in a fixed palette of 8 sunset colors,
with a one-pixel dark outline around each main shape and flat areas of color. No
anti-aliasing and no blur. Scale it up by whole numbers with hard edges (nearest
neighbor).
```

</details>

<details>
<summary>Halftone</summary>
<br>

A picture made of evenly spaced dots, the way newspapers print photos. The dots are big where it is dark and small where it is light, so one ink can show many shades. From a distance the dots blend together.

```text
Render it as a halftone: round dots on a grid turned 45 degrees, 10px apart, each dot's
size following the darkness of the picture, printed in black on off-white paper. No gray
pixels: only ink or paper.
```

</details>

<details>
<summary>Spring Physics</summary>
<br>

Things move as if a metal spring pulled them into place, often with a small bounce. You set the spring, not a time: stiffness is how hard it pulls, and damping is how soon the bouncing stops. Send something back halfway, and it turns without a jump.

```text
Animate with a spring: stiffness 180, damping 14, mass 1.0. Expect about 15% overshoot
and a settle time near 0.65s. Allow interruption and carry velocity over.
```

</details>

<details>
<summary>Easing Curve</summary>
<br>

How a movement speeds up and slows down on its way, drawn as a curve: steep is fast, flat is slow. A straight line is one even speed, like a machine. The curve called ease-out starts fast and ends gently, good for things that appear on screen.

```text
Use an ease-out easing curve, cubic-bezier(0.00, 0.00, 0.58, 1.00), over 200ms. Use the
same curve everywhere this movement appears, and skip it when the user asks for reduced
motion.
```

</details>

<details>
<summary>Stagger</summary>
<br>

Items animate one after another, or in waves, instead of all at once. A small fixed delay between them leads the eye through the group.

```text
Stagger the entrance of the 6 items in a list: each fades and rises over 300ms with a
strong ease-out, and starts 60ms after the one before, from the first item on. The whole
entrance takes 600ms; keep it under a second, and show everything at once for people who
ask for reduced motion.
```

</details>

<details>
<summary>Squash and Stretch</summary>
<br>

A moving shape stretches along its path when it is fast and squashes flat when it hits something, so it feels soft and alive instead of stiff. Its volume, the space it fills, stays the same: the flatter it gets, the wider it gets.

```text
Add squash and stretch to the bounce: stretch the ball by up to 30% along its path at
top speed, and squash it by 30% on impact. Keep its bottom edge on the floor while it
squashes. Keep its volume: when it gets shorter it gets wider by the same factor. Return
to a perfect circle at the top of each arc. One bounce takes 0.9 s.
```

</details>

<details>
<summary>Parallax</summary>
<br>

As you scroll or move the view, things in front slide by fast and things at the back move slowly, as seen from a train window. The picture is split into layers with different speeds, and your eye sees the difference as depth.

```text
Add parallax with 4 layers: when the view moves, the nearest layer moves the full
distance and each layer behind it less, down to 0.4 times for the farthest. Move the
layers sideways only. Tie the movement to the person's own scroll or pointer, never to a
timer, and turn it off for people who ask for reduced motion.
```

</details>

<details>
<summary>Impact Frame</summary>
<br>

In a cartoon or a game, one drawing that looks very different from all the others, often plain black and white. It flashes for a tiny moment when something is hit. It is gone at once, but you feel it.

```text
Add an impact frame when the “SOLD” stamp lands on this auction card. For 1 frame at 24
a second, about 42 ms, show the whole card in pure black and white, with light and dark
swapped, with thin lines that point at the stamp. Let nothing move while it shows, then
go straight back to normal and let the card settle. Keep it for the sale: on a new bid
only the number jumps. Never flash more than three times in a second, and leave the
flash out for people who ask for less motion.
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

Is a look missing? A new term takes a few steps, and [CONTRIBUTING.md](CONTRIBUTING.md) walks you through them. It also lists the [terms that wait for a page](CONTRIBUTING.md#terms-that-wait-for-a-page). If you only have the name, [open an issue](../../issues/new) with it.

## Credits

The scene on the Shader page is rebuilt from Dennis's computer graphics final, and so are the shaders behind fBm Terrain, Toon / Cel Shading, Phong + Attenuation and Cubemap Skybox. [How it all works](CONTRIBUTING.md#the-3d-scene)

The monkey is Suzanne, the test model that comes with Blender.

## License

[MIT](LICENSE). Use it, change it and share it, in paid work too. Just keep the license text with it.
