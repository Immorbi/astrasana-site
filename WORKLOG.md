# Astrasana Holding: homepage work log

A short record of how the homepage was built to the **Frontpage** brief: what each block does, which files hold it,
and which tools, skills and React Bits components were used. The site is static HTML/CSS/JS with no build step.

## The homepage, block by block (brief → site)

| Brief | On the site | Files |
|---|---|---|
| 1. *Swiss medical cannabis. From seed to patient.* | Corporate violet gradient with **SideRays** light shafts and **lilac liquid-glass capsules** (three.js). A few capsules swim in front of the headline. No pointer effects. | `corporate/side-rays.js`, `corporate/hero-capsules.js`, `land/vendor/three-0.170.module.min.js` |
| Way into the pharmacy | The pharmacy shows through the **Astrasana mark**, which grows to the full screen. It has ScrollExpand's smoothing, and the film inside eases back from a zoom. | `corporate/transitions.js` (part 1) |
| 2. *18 Partner Pharmacies. 5,000 Patients. Nationwide Coverage.* | The client's pharmacy film, scrubbed by the scroll, under a violet glass card. The lines come out of a blur one by one. **CountUp** rolls the figures 18 and 5,000 in lilac. Three side slogans and a *Pharmacies →* button. | `corporate/pharmacy3d.js`, `corporate/count-up.js`, `corporate/video/pharmacy-walk.mp4` |
| Giant line | *Cultivated to the Highest Standards.* in glass letters crosses the screen. An **outlined Astrasana mark** draws itself behind it. A soft white-to-violet gradient leads into the next block. | `corporate/scenes.js`, `corporate/transitions.js` (part 4) |
| 3. *Cultivated to the Highest Standards. Swiss Precision in Every Detail.* | **Top to bottom**, as in the brief: the greenhouse picture (labs line and *Cultivation →*), then down the plant to its roots (GACP line, then *Swiss Precision*). The blur clears quickly once the way down starts. Each caption sits on an even, blurred deep-violet scrim. | `corporate/v2.js` (grow scene), `corporate/video/plant-rise.mp4` |
| 4. *Swiss Roots. International Presence. Four Countries.* | Dark globe with flights from Switzerland to the Czech Republic, the UK and Japan. The block opens from a card (**ScrollExpand**). A click on the globe or the button opens About Us. | `corporate/globe.js`, `corporate/transitions.js` (part 5) |
| 5. *Strong Partnerships. Shared Expertise. Greater Impact.* | Partner logos come together from both sides while the title appears phrase by phrase. | `corporate/scenes.js` |
| 6. Newsroom | Same three articles as the current site, with their summaries and *View all articles*. | `index.html` |

### Around the page

- **Loader in the logo's style.** The Astrasana mark fills with a lilac-to-violet gradient. The site opens only once every image, every scroll film, the fonts and the first-screen effects are ready, with a hard stop at 45 s. Inline in `index.html`.
- **Liquid-glass header on every page.** The capsule header refracts what is behind it: each element gets a displacement map drawn for its own size, with a slight colour split at the rim. Over light blocks it is a milky glass, over dark blocks a violet one, and it fades between the two. See `corporate/liquid-glass.js` and the project skill `.claude/skills/liquid-glass/SKILL.md`.
- **Pill menu.** On hover a colour pill rises behind the label, the label rolls to a copy of itself, and the pill stretches with a spring. It plays an intro when the page opens. See `corporate/pill-nav.js`.
- **Naming cursor.** A light violet disc names the block under the pointer, and a click opens that part of the site. See `corporate/cursor.js`.
- **Smooth scroll.** Lenis with a soft `lerp` (0.075). Scroll films are every-frame-keyframe H.264 at 1920 px, near-lossless (crf 16), and follow the scroll with easing. See `corporate/motion.js`.
- **No bold in headings.** Headings use medium weight (500) throughout.
- **Phones.** The header shows the Astrasana mark only. The giant line is plain lilac (no WebGL glass). Every pinned scene was checked at iPhone 13 size.

## React Bits components used (ported to plain JS)

The site has no React, so each component was rewritten as a small vanilla module. The original shaders and logic were kept and only the React wrapper was replaced with `X.mount(element, props)`. Sources were taken from the public `DavidHDev/react-bits` repository, because `reactbits.dev` and `npx shadcn` are blocked by this environment's network policy.

| Component | Used for | File |
|---|---|---|
| SideRays | First screen light shafts | `corporate/side-rays.js` |
| CountUp | 18 / 5,000 odometer roll | `corporate/count-up.js` |
| ScrollExpand | Pharmacy reveal smoothing, Four Countries card | `corporate/transitions.js` |
| GlassSurface | Ideas for the liquid-glass header (mapped to `liquid-glass.js` options) | `corporate/liquid-glass.js` |
| FluidGlass | Glass settings for the capsules (ior 1.5, dispersion, rim) | `corporate/hero-capsules.js` |
| PillNav | Hover fill, roll, spring and intro of the menu | `corporate/pill-nav.js` |
| LiquidEther | Tried as the first-screen ground, replaced by SideRays (kept, not loaded) | `corporate/liquid-ether.js` |
| GradientWaves | Tried as the first-screen ground, replaced (kept, not loaded) | `corporate/waves.js` |
| Team 2 (idea only) | Kept, not loaded: one large index of names beside a fixed portrait slot. Written from scratch, because the Pro block needs the license key | `corporate/team-index.js` |
| Team 1 (idea only) | Team & Career: portrait grid with department filters and the hovered person in focus (the page uses this one). Written from scratch, because the Pro block needs the license key | `corporate/team-grid.js` |
| WarpText | Tried on the headline, removed on request (kept, not loaded) | `corporate/warp-text.js` |

## Skills and tools

- **Claude Code skills**
  - `liquid-glass` (made for this project): how to use and tune the glass.
  - `animate`, `choreograph`, `apple-design`, `animation-performance`: for timing, easing and keeping the motion in the frame budget.
  - `design-taste-frontend` and `impeccable`: design direction.
- **Blender 4.3** (as a Python module)
  - The client's pharmacy model was relit and baked to a lightmap for an earlier 3D version (`work/blender/`).
  - The violet dropper was rendered as a turning sprite (`work/blender/vd_*.py`).
- **ffmpeg + numpy**
  - The metal belt was painted out of the conveyor video (`work/video/nobelt.py`).
  - The first-screen glow was recoloured to the brand violets and turned into a seamless loop, motion-interpolated to 120 fps (`work/video/hero-glow.py`).
  - The drops were recoloured (`work/video/hero-goop.py`).
  - The scroll films were re-encoded.
- **Playwright (Chromium)**: every change was checked with screenshots at desktop and phone sizes, along with page errors, failed requests and video seek timing (`work/qa/`).
- **GSAP + ScrollTrigger** pin and scrub the scenes, and **three.js** draws the glass capsules (r170, vendored) and the 3D pharmacy (r128).

## Working rules kept

- Everything is pushed to `main`. `origin/main` is checked for others' changes before every push.
- Cache-busting `?v=` tags are bumped on every changed CSS or JS file.
- Media sources and the tools that made them live in `work/`. The pages never load anything from there.
