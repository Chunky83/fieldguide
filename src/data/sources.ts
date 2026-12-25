import type { SpecimenId } from "@/data/terms";
import type { Source } from "@/types/fieldguide";

// The one file of the app that may hold a web address. Each is a link for the reader, and nothing loads it.
export const sources: Record<SpecimenId, Source[]> = {
  wireframe: [
    {
      title: "How to Draw a Wireframe (Even if You Can't Draw)",
      by: "Kelley Gordon, Nielsen Norman Group",
      year: 2021,
      href: "https://www.nngroup.com/articles/draw-wireframe-even-if-you-cant-draw/",
      note: "What a wireframe shows, and how to sketch one for a product page, step by step.",
    },
    {
      title: "Wireframes",
      by: "Digital.gov",
      href: "https://digital.gov/guides/research-collaboration/designing/wireframing",
      note: "A short method card from the US government: what a wireframe is, why to make one, and how.",
    },
  ],
  "visual-hierarchy": [
    {
      title: "Visual Hierarchy in UX: Definition",
      by: "Kelley Gordon, Nielsen Norman Group",
      year: 2021,
      href: "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/",
      note: "Defines visual hierarchy and shows how color, scale and grouping set it, with the squint test.",
    },
    {
      title: "Chapter 8: Graphic Design",
      by: "Patrick J. Lynch and Sarah Horton, Web Style Guide",
      href: "https://webstyleguide.com/8-graphic-design.html",
      note: "A free book chapter on how size, weight, color and white space tell a reader where to look.",
    },
  ],
  "bento-grid": [
    {
      title: "What is the Bento UI Trend, and How Can You Get Started?",
      by: "Louise North, Web Designer Depot",
      year: 2023,
      href: "https://webdesignerdepot.com/what-is-the-bento-ui-trend-and-how-can-you-get-started/",
      note: "Where the lunch-box name comes from, and why the tiles have rounded corners and mixed sizes.",
    },
    {
      title: "Bento grid layout with CSS grid and container queries",
      by: "Steve McKinney",
      year: 2024,
      href: "https://iamsteve.me/blog/bento-layout-css-grid",
      note: "Builds a bento grid with three tile sizes, where each tile fits its title and image to its own width.",
    },
  ],
  "nine-patch": [
    {
      title: "Controlling distortion when scaling",
      by: "Adobe",
      href: "https://help.adobe.com/en_US/as3/dev/WS5b3ccc516d4fbf351e63e3d118a9b8e309-7fdd.html",
      note: "9-slice scaling in Flash: the corners keep their size, the edges stretch one way, the center both ways.",
    },
    {
      title: "border-image-slice",
      by: "MDN contributors",
      href: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/border-image-slice",
      note: "How CSS cuts an image into four corners, four edges and a center to draw a border.",
    },
    {
      title: "Drawables overview",
      by: "Android Developers",
      href: "https://developer.android.com/develop/ui/views/graphics/drawables",
      note: "See NinePatch drawables: a PNG whose one-pixel border marks which parts may stretch.",
    },
  ],
  "rice-the-design": [
    {
      title: "How ricing shifted from cars to computers",
      by: "Jason Eckert",
      year: 2019,
      href: "https://jasoneckert.github.io/myblog/how-ricing-shifted-from-cars-to-computers/",
      note: "How a word for dressing up small cars came to mean customizing a Linux desktop.",
    },
    {
      title: "Rice burner",
      by: "Wikipedia",
      href: "https://en.wikipedia.org/wiki/Rice_burner",
      note: "Covers the insult “rice burner”, the related “ricer” and “riced out”, and the view that the term is racist.",
    },
  ],
  "type-scale": [
    {
      title: "More Meaningful Typography",
      by: "Tim Brown, A List Apart",
      year: 2011,
      href: "https://alistapart.com/article/more-meaningful-typography/",
      note: "Builds a modular scale from a text size, a headline size and one ratio, then sets a web page with it.",
    },
    {
      title: "Modular Scale",
      by: "Scott Kellum and Tim Brown",
      year: 2010,
      href: "https://www.modularscale.com/",
      note: "A calculator that lists the sizes for any base and ratio.",
    },
    {
      title: "The typographic scale",
      by: "Spencer Mortensen",
      year: 2011,
      href: "https://spencermortensen.com/articles/typographic-scale/",
      note: "Fits a formula to the font sizes that old print shops used, and shows where their list strays from it.",
    },
  ],
  "skeleton-screen": [
    {
      title: "Mobile Design Details: Avoid The Spinner",
      by: "Luke Wroblewski",
      year: 2013,
      href: "https://www.lukew.com/ff/1797/mobile-design-details-avoid-the-spinner",
      note: "The post that introduced skeleton screens, after spinners made an app feel slow.",
    },
    {
      title: "Skeleton Screens 101",
      by: "Samhita Tankala, Nielsen Norman Group",
      year: 2023,
      href: "https://www.nngroup.com/articles/skeleton-screens/",
      note: "The kinds of skeleton screen, and when to use one instead of a spinner or a progress bar.",
    },
    {
      title: "Optimize Cumulative Layout Shift",
      by: "Addy Osmani and Barry Pollard, web.dev",
      year: 2020,
      href: "https://web.dev/articles/optimize-cls",
      note: "Why pages jump while they load, and how keeping room for late content prevents it.",
    },
  ],
  "empty-state": [
    {
      title: "Designing Empty States in Complex Applications: 3 Guidelines",
      by: "Kate Kaplan, Nielsen Norman Group",
      year: 2021,
      href: "https://www.nngroup.com/articles/empty-state-interface-design/",
      note: "Three guidelines: say what is going on, teach what belongs there, and offer a way to start.",
    },
    {
      title: 'The Challenge of Designing the "Blank Slate"',
      by: "Jason Fried, Signal vs. Noise",
      year: 2003,
      href: "https://signalvnoise.com/archives/000375",
      note: "An early case for designing the screen people see before there is any data.",
    },
  ],
  affordance: [
    {
      title: "Signifiers, not affordances",
      by: "Don Norman",
      year: 2008,
      href: "https://jnd.org/signifiers-not-affordances/",
      note: "The case that people need cues they can perceive, called signifiers, to know what they can do.",
    },
    {
      title: "Affordances",
      by: "Victor Kaptelinin, The Encyclopedia of Human-Computer Interaction",
      year: 2014,
      href: "https://ixdf.org/literature/book/the-encyclopedia-of-human-computer-interaction-2nd-ed/affordances",
      note: "A long chapter on the idea, from the psychologist James Gibson to interface design, and the debates over it.",
    },
  ],
  "coyote-time": [
    {
      title: "Celeste & Forgiveness",
      by: "Maddy Thorson",
      href: "https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html",
      note: "A developer of the game Celeste shows its forgiving tricks, starting with coyote time and jumps pressed early.",
    },
    {
      title: "Coyote Time",
      by: "GDQuest",
      href: "https://www.gdquest.com/library/glossary/coyote_time/",
      note: "A short entry: the grace period, the cartoon behind the name, and code for Godot, a tool for making games.",
    },
  ],
  "spatial-flow": [
    {
      title: "Designing Fluid Interfaces",
      by: "Apple",
      year: 2018,
      href: "https://developer.apple.com/videos/play/wwdc2018/803/",
      note: "A design talk with a transcript, where one part covers why a screen should leave the way it came in.",
    },
    {
      title: "Directionality and gravity",
      by: "Microsoft",
      href: "https://learn.microsoft.com/en-us/windows/apps/design/motion/directionality-and-gravity",
      note: "Windows guidance on forward and back motion, and how direction helps people keep their bearings.",
    },
  ],
  sandbox: [
    {
      title: "Sandbox (software development)",
      by: "Wikipedia",
      href: "https://en.wikipedia.org/wiki/Sandbox_(software_development)",
      note: "A short overview of sandboxes that keep untested changes away from the live system.",
    },
    {
      title: "Sandboxes",
      by: "Stripe",
      href: "https://docs.stripe.com/sandboxes",
      note: "One product's sandbox: a separate place to try things without touching the live setup.",
    },
  ],
  "input-buffering": [
    {
      title: "Opinion: Dealing With Designer Input Latency",
      by: "Norm Nazaroff, Game Developer",
      year: 2011,
      href: "https://www.gamedeveloper.com/design/opinion-dealing-with-designer-input-latency",
      note: "A game programmer on storing an early press and acting on it later, and when that backfires.",
    },
    {
      title: "Celeste & Forgiveness",
      by: "Maddy Thorson",
      href: "https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html",
      note: "A developer of the game Celeste shows its forgiving controls, such as a jump pressed just before landing.",
    },
    {
      title: "The Fighting Game Glossary",
      by: "Infil",
      href: "https://glossary.infil.net/?t=Buffer%20Window",
      note: "The Buffer Window entry: how fighting games accept an early input and use it when they can.",
    },
  ],
  "optimistic-ui": [
    {
      title: "True Lies Of Optimistic User Interfaces",
      by: "Denys Mishunov, Smashing Magazine",
      year: 2016,
      href: "https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/",
      note: "Why showing success early feels right, and how to step back when a request fails.",
    },
    {
      title: "useOptimistic",
      by: "React",
      href: "https://react.dev/reference/react/useOptimistic",
      note: "Ready-made code that shows a result before the work is done, with an example that recovers from errors.",
    },
    {
      title: "7 Principles of Rich Web Applications",
      by: "Guillermo Rauch",
      year: 2014,
      href: "https://rauchg.com/2014/7-principles-of-rich-web-applications",
      note: "Principle two of seven: react to a click before the server replies, but not for a payment or a logout.",
    },
  ],
  "progressive-disclosure": [
    {
      title: "Progressive Disclosure",
      by: "Jakob Nielsen, Nielsen Norman Group",
      year: 2006,
      href: "https://www.nngroup.com/articles/progressive-disclosure/",
      note: "Defines the pattern, how to split the options, and how it differs from staged disclosure, which goes in steps.",
    },
  ],
  shader: [
    {
      title: "GLSL shaders",
      by: "MDN contributors",
      href: "https://developer.mozilla.org/en-US/docs/Games/Techniques/3D_on_the_web/GLSL_Shaders",
      note: "A beginner's walkthrough that writes a vertex and a fragment shader and puts them on a cube.",
    },
    {
      title: "Shade trees",
      by: "Robert L. Cook",
      year: 1984,
      href: "https://dl.acm.org/doi/10.1145/800031.808602",
      note: "Builds each surface's shading from a tree of small steps instead of one fixed formula for all surfaces.",
    },
    {
      title: "Shader",
      by: "OpenGL Wiki, The Khronos Group",
      href: "https://wikis.khronos.org/opengl/Shader",
      note: "Defines a shader as the program for one stage, or step, of the graphics card's work, and lists the stages.",
    },
  ],
  "fresnel-shader": [
    {
      title: "Fresnel Effect Node",
      by: "Unity Technologies",
      href: "https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/Fresnel-Effect-Node.html",
      note: "The effect, its use for rim lighting, and the one-line formula behind it.",
    },
    {
      title: "Chapter 7. Environment Mapping Techniques",
      by: "Randima Fernando and Mark J. Kilgard, The Cg Tutorial",
      year: 2003,
      href: "https://developer.nvidia.com/w/CgTutorial/cg_tutorial_chapter07.html",
      note: "Section 7.4 explains the Fresnel effect and a simple shader version of it.",
    },
  ],
  dithering: [
    {
      title: "Ditherpunk — The article I wish I had about monochrome image dithering",
      by: "Surma",
      year: 2021,
      href: "https://surma.dev/things/ditherpunk/",
      note: "An illustrated guide to the main kinds: random noise, Bayer patterns, blue noise and error diffusion.",
    },
    {
      title: "Joel Yliluoma's arbitrary-palette positional dithering algorithm",
      by: "Joel Yliluoma",
      year: 2011,
      href: "https://bisqwit.iki.fi/story/howto/dither/jy/",
      note: "Ordered dithering with a Bayer pattern, then three algorithms that adapt it to small, uneven palettes.",
    },
    {
      title: "PCM television bandwidth reduction using pseudo-random noise",
      by: "Lawrence G. Roberts",
      year: 1961,
      href: "https://dspace.mit.edu/handle/1721.1/153970",
      note: "The MIT thesis that added noise to pictures, so that fewer brightness levels still look smooth.",
    },
  ],
  "pbr-material": [
    {
      title: "Theory",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/PBR/Theory",
      note: "The ideas behind PBR step by step, then the textures for base color (albedo), metalness and roughness.",
    },
    {
      title: "SIGGRAPH 2012 Course: Practical Physically Based Shading in Film and Game Production",
      by: "Stephen Hill and Stephen McAuley, organizers",
      year: 2012,
      href: "https://blog.selfshadow.com/publications/s2012-shading-course/",
      note: "Free course notes: Brent Burley's Disney talk lays out a model with base color, metallic and roughness.",
    },
    {
      title: "Physically Based Rendering in glTF",
      by: "The Khronos Group",
      href: "https://www.khronos.org/gltf/pbr",
      note: "What base color, metallic, roughness and further properties do in the glTF 3D file format.",
    },
  ],
  "normal-mapping": [
    {
      title: "Normal Mapping",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Advanced-Lighting/Normal-Mapping",
      note: "Lights each pixel by a normal read from a texture, then shows how tangent space fits one map to any surface.",
    },
    {
      title: "Appearance-Preserving Simplification",
      by: "Jonathan Cohen, Marc Olano and Dinesh Manocha",
      year: 1998,
      href: "https://userpages.cs.umbc.edu/olano/papers/aps/",
      note: "An early paper that keeps the detail of a simplified model by storing its normals in a map.",
    },
    {
      title: "Introduction to normal maps (bump mapping)",
      by: "Unity Technologies",
      href: "https://docs.unity.com/en-us/engine/current/manual/materials-and-shaders/built-in/shader-built-in-configure-properties/standard-shader-texture-maps/material-parameter-normal-map/map",
      note: "How the colors of a normal map stand for directions, and why the surface looks flat from a very low angle.",
    },
  ],
  "ambient-occlusion": [
    {
      title: "SSAO",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Advanced-Lighting/SSAO",
      note: "Why creases and corners darken, then SSAO, the fast kind for games, worked out only from what is on screen.",
    },
    {
      title: "Chapter 17. Ambient Occlusion",
      by: "Matt Pharr and Simon Green, GPU Gems",
      year: 2004,
      href: "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-17-ambient-occlusion",
      note: "A free book chapter on working out occlusion ahead of time, with credit to the film work behind it.",
    },
  ],
  "specular-occlusion": [
    {
      title: "Physically Based Rendering in Filament",
      by: "Romain Guy and Mathias Agopian",
      href: "https://google.github.io/filament/main/filament.html",
      note: "Its part on specular occlusion explains light leaks, a glow where no light gets in, and gives a formula.",
    },
    {
      title: "Siggraph 2014 : Moving Frostbite to Physically based rendering V3",
      by: "Sébastien Lagarde and Charles de Rousiers",
      year: 2015,
      href: "https://seblagarde.wordpress.com/2015/07/14/siggraph-2014-moving-frostbite-to-physically-based-rendering/",
      note: "Links the Frostbite course notes, whose section 4.10 gives a short formula for specular occlusion.",
    },
  ],
  bloom: [
    {
      title: "Bloom",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Advanced-Lighting/Bloom",
      note: "Step by step: take the bright parts, soften them with a Gaussian blur, and blend them back.",
    },
    {
      title: "Chapter 21. Real-Time Glow",
      by: "Greg James and John O'Rorke, GPU Gems",
      year: 2004,
      href: "https://developer.nvidia.com/gpugems/gpugems/part-iv-image-processing/chapter-21-real-time-glow",
      note: "A free book chapter on glow in games: draw the glowing parts, blur them cheaply, add them back.",
    },
    {
      title: "Physically-based glare effects for digital images",
      by: "Greg Spencer, Peter Shirley, Kurt Zimmerman and Donald P. Greenberg",
      year: 1995,
      href: "https://history.siggraph.org/learning/physically-based-glare-effects-for-digital-images-by-spencer-shirley-zimmerman-and-greenberg/",
      note: "The abstract of a paper on why the eye sees bloom around bright lights and how to add it to images.",
    },
  ],
  "fbm-terrain": [
    {
      title: "Fractal Brownian Motion",
      by: "Patricio Gonzalez Vivo and Jen Lowe, The Book of Shaders",
      year: 2015,
      href: "https://thebookofshaders.com/13/",
      note: "A gentle, interactive chapter on octaves of noise: how much finer (lacunarity) and lower (gain) each gets.",
    },
    {
      title: "value noise derivatives",
      by: "Inigo Quilez",
      year: 2008,
      href: "https://iquilezles.org/articles/morenoise/",
      note: "Builds terrain from octaves of value noise, with code, and uses its slope to tell which way the ground faces.",
    },
    {
      title: "fBM",
      by: "Inigo Quilez",
      year: 2019,
      href: "https://iquilezles.org/articles/fbm/",
      note: "Where the name comes from, how octaves add up, and why halving their height each time suits mountains.",
    },
  ],
  "toon-cel-shading": [
    {
      title: "Toon Shader",
      by: "Roystan",
      href: "https://roystan.net/articles/toon-shader/",
      note: "A step-by-step Unity tutorial: banded light, a hard-edged highlight, rim light and shadows.",
    },
    {
      title: "Stylized Rendering Techniques For Scalable Real-Time 3D Animation",
      by: "Adam Lake, Carl Marshall, Mark Harris and Marc Blackstein",
      year: 2000,
      href: "https://markmark.net/npar/",
      note: "A co-author's page for an early paper on real-time cartoon shading, with pictures and the PDF.",
    },
  ],
  "phong-attenuation": [
    {
      title: "Basic Lighting",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Lighting/Basic-Lighting",
      note: "Builds Phong lighting: a faint light all over (ambient), a bright side (diffuse) and a shiny spot (specular).",
    },
    {
      title: "Light casters",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Lighting/Light-casters",
      note: "The falloff of a point light with the constant, linear and quadratic formula, and the shader code.",
    },
    {
      title: "Illumination for computer generated pictures",
      by: "Bui Tuong Phong",
      year: 1975,
      href: "https://dl.acm.org/doi/10.1145/360825.360839",
      note: "The paper behind the Phong model: diffuse light plus a highlight that depends on the view.",
    },
  ],
  "cubemap-skybox": [
    {
      title: "Cubemaps",
      by: "Joey de Vries, LearnOpenGL",
      href: "https://learnopengl.com/Advanced-OpenGL/Cubemaps",
      note: "How to load six images as a cubemap and draw them as a skybox, where the direction you look in picks the spot.",
    },
    {
      title: "Applications of world projections",
      by: "Ned Greene",
      year: 1986,
      href: "https://graphicsinterface.org/proceedings/gi1986/gi1986-20/",
      note: "The paper that argues for storing a whole surrounding scene on the faces of a cube.",
    },
  ],
  glassmorphism: [
    {
      title: "Glassmorphism: Definition and Best Practices",
      by: "Megan Brown, Nielsen Norman Group",
      year: 2024,
      href: "https://www.nngroup.com/articles/glassmorphism/",
      note: "Defines the style, shows how opacity, blur and borders make it, and gives advice on contrast.",
    },
    {
      title: "backdrop-filter",
      by: "MDN contributors",
      href: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter",
      note: "The CSS property that blurs what is behind an element on a web page, with examples and browser support.",
    },
  ],
  skeuomorphism: [
    {
      title: "Skeuomorphism",
      by: "Megan Chan, Nielsen Norman Group",
      year: 2024,
      href: "https://www.nngroup.com/articles/skeuomorphism/",
      note: "What the term means in interfaces, how it helps people learn, and how the look came and went.",
    },
    {
      title: "The Meaning of Ornament; or its Archaeology and its Psychology",
      by: "H. Colley March",
      year: 1890,
      href: "https://archive.org/details/transactionslan06socigoog/page/n180/mode/2up",
      note: "Printed page 166, where the word skeuomorph is invented, for ornament that comes from how a thing is built.",
    },
  ],
  neumorphism: [
    {
      title: "Neumorphism in user interfaces",
      by: "Michał Malewicz",
      href: "https://hype4.academy/articles/design/neumorphism-in-user-interfaces",
      note: "Tells how the style got its name, then gives the two-shadow recipe and its contrast problems.",
    },
    {
      title: "Neumorphism and CSS",
      by: "Adrian Bece, CSS-Tricks",
      year: 2020,
      href: "https://css-tricks.com/neumorphism-and-css/",
      note: "How to build raised and pressed soft UI with CSS shadows, and where its contrast fails.",
    },
  ],
  "neo-brutalism": [
    {
      title: "Neobrutalism: Definition and Best Practices",
      by: "Hayat Sheikh, Nielsen Norman Group",
      year: 2025,
      href: "https://www.nngroup.com/articles/neobrutalism/",
      note: "Defines the style, shows real examples, and says how to keep it readable and usable.",
    },
  ],
  "mesh-gradient": [
    {
      title: "Mesh objects overview",
      by: "Adobe",
      href: "https://helpx.adobe.com/illustrator/desktop/paint-and-fill/create-and-edit-meshes/mesh-objects-overview.html",
      note: "The parts of a mesh in Illustrator: the lines, the points that hold color, and the patches between.",
    },
    {
      title: "MeshGradient",
      by: "Apple",
      href: "https://developer.apple.com/documentation/swiftui/meshgradient",
      note: "For people who write Apple apps in SwiftUI: a gradient from a grid of colored points, with sample code.",
    },
  ],
  isometric: [
    {
      title: "3.3: Isometric projections",
      by: "Edoarda Corradi Dell'Acqua and Jamshid Mohammadi",
      href: "https://eng.libretexts.org/Courses/Illinois_Institute_of_Technology/Introduction_to_Engineering_Drawing_and_Design/03%3A_Module_C_-__Auxiliary_views_section_views_isometric_and_oblique_projections/3.03%3A_Isometric_projections",
      note: "A free textbook section on how isometric views are built, with the lines at 30 degrees and the scale.",
    },
    {
      title: "Isometric Projection in Game Development",
      by: "Gustavo Pezzi",
      year: 2022,
      href: "https://pikuma.com/blog/isometric-projection-in-games",
      note: "Why most isometric games use tiles twice as wide as they are tall, and how true isometric differs.",
    },
    {
      title: "On Isometrical Perspective",
      by: "William Farish",
      year: 1822,
      href: "https://archive.org/details/transactions01camb/page/n36/mode/2up",
      note: "The scanned paper that named the method, which let his assistants build lecture models from drawings.",
    },
  ],
  "low-poly": [
    {
      title: "How To Make Low Poly Look Good",
      by: "Pontus Albrecht, Game Developer",
      year: 2018,
      href: "https://www.gamedeveloper.com/design/how-to-make-low-poly-look-good",
      note: "Defines the flat shaded look, then builds a scene step by step: shape, color, light and haze.",
    },
    {
      title: "A comprehensive history of low-poly art, Pt. 1",
      by: "Tim Schneider, Killscreen",
      year: 2014,
      href: "https://www.killscreen.com/poly-generational/",
      note: "From the hardware limits of the 1990s to a style that artists now choose on purpose.",
    },
    {
      title: "Shading",
      by: "Blender Manual",
      href: "https://docs.blender.org/manual/en/latest/scene_layout/object/editing/shading.html",
      note: "One 3D shape, flat shaded and smooth shaded, and what changes between the two.",
    },
  ],
  voxel: [
    {
      title: "Voxelart Styles in Video Games",
      by: "Zach Soares, Game Developer",
      year: 2019,
      href: "https://www.gamedeveloper.com/art/voxelart-styles-in-video-games",
      note: "A voxel artist compares the main voxel art styles in games, and says what sets the form apart.",
    },
    {
      title: "Voxel",
      by: "Wikipedia",
      href: "https://en.wikipedia.org/wiki/Voxel",
      note: "Where the word comes from, how a voxel relates to a pixel, and where voxels are used.",
    },
  ],
  "pixel-art": [
    {
      title: "Pixel Art Tutorial: Basics",
      by: "Derek Yu",
      year: 2019,
      href: "https://www.derekyu.com/makegames/pixelart.html",
      note: "A step-by-step sprite tutorial: palette, outline, shading, dithering and clean scaling.",
    },
    {
      title: "Crisp pixel art look with image-rendering",
      by: "MDN contributors",
      href: "https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look",
      note: "How to scale pixel art up in a browser so that its edges stay sharp instead of blurring.",
    },
    {
      title: "ACM president's letter: Pixel Art",
      by: "Adele Goldberg and Robert Flegal",
      year: 1982,
      href: "https://dl.acm.org/doi/10.1145/358728.358731",
      note: "The letter that named pixel art, for scanned photos combined with freehand drawing at Xerox.",
    },
  ],
  halftone: [
    {
      title: "WebGL halftone shader: a step-by-step tutorial",
      by: "Stefan Gustavson",
      year: 2012,
      href: "https://itn-web.it.liu.se/~stegu76/webglshadertutorial/shadertutorial.html",
      note: "Builds the effect in code step by step, from a plain grid of dots to dots sized by how dark the picture is.",
    },
    {
      title: "Halftone",
      by: "Wikipedia",
      href: "https://en.wikipedia.org/wiki/Halftone",
      note: "How dots of varying size or spacing imitate shades, with the history of halftone in newspapers.",
    },
  ],
  "spring-physics": [
    {
      title: "A Friendly Introduction to Spring Physics",
      by: "Josh W. Comeau",
      year: 2020,
      href: "https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/",
      note: "How mass, tension and friction shape a spring animation, and why it feels natural.",
    },
    {
      title: "Animate movement using spring physics",
      by: "Android Developers",
      href: "https://developer.android.com/develop/ui/views/animations/spring-animation",
      note: "The guide to stiffness and damping ratio, with a looping example of each setting, and code.",
    },
  ],
  "easing-curve": [
    {
      title: "<easing-function>",
      by: "MDN contributors",
      href: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function",
      note: "Each kind of CSS easing with its curve, what ease-out means, and an example to compare them.",
    },
    {
      title: "CSS Easing Functions Level 1",
      by: "Brian Birtles, Dean Jackson and Matt Rakow, W3C",
      href: "https://www.w3.org/TR/css-easing-1/",
      note: "The official definition of easing on the web, with cubic-bezier() and ease-out, the names that code uses.",
    },
    {
      title: "Robert Penner's Easing Functions",
      by: "Robert Penner",
      href: "https://robertpenner.com/easing/",
      note: "Home of the widely copied easing equations, with a free book chapter that explains them.",
    },
  ],
  stagger: [
    {
      title: "stagger",
      by: "Motion, the animation library",
      href: "https://motion.dev/docs/stagger",
      note: "Staggering in code, with waves that start at the center, the edges or any point of a grid.",
    },
    {
      title: "Motion",
      by: "IBM, Carbon Design System",
      href: "https://www.carbondesignsystem.com/building-blocks/foundations/motion/choreography",
      note: "Why and in what order things should appear one by one, with a stricter limit than ours: 500 ms in all.",
    },
  ],
  "squash-and-stretch": [
    {
      title: "Principles of Animation: Squash and Stretch",
      by: "HyperGraph, ACM SIGGRAPH",
      year: 1999,
      href: "https://education.siggraph.org/static/HyperGraph/animation/character_animation/principles/squash_and_stretch.htm",
      note: "A one-page summary of the rule, with the bouncing ball and how to keep the volume.",
    },
    {
      title: "Principles of traditional animation applied to 3D computer animation",
      by: "John Lasseter",
      year: 1987,
      href: "https://dl.acm.org/doi/10.1145/37401.37407",
      note: "Explains the principles of hand-drawn animation, squash and stretch first, and how to use them in 3D.",
    },
  ],
  parallax: [
    {
      title: "2D Parallax",
      by: "Godot Engine",
      href: "https://docs.godotengine.org/en/stable/tutorials/2d/2d_parallax.html",
      note: "A tutorial for game makers that builds depth by giving each background layer its own scroll speed.",
    },
    {
      title: "Parallax scrolling",
      by: "Wikipedia",
      href: "https://en.wikipedia.org/wiki/Parallax_scrolling",
      note: "An overview of the technique, from cartoon films with layered drawings to early 1980s video games.",
    },
  ],
};
