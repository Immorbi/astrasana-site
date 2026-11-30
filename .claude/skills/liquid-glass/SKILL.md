---
name: liquid-glass
description: >-
  Liquid glass on the Astrasana site: a refracting glass layer with a bright rim, a top sheen and a highlight that
  follows the pointer, from corporate/liquid-glass.js. Use when an element of this site should look like Apple-style
  liquid glass (the header, a pill, a card or a button over a picture or video), when tuning how strongly it refracts,
  or when glass looks wrong (a ring around a child, a stretched rim, no blur in a browser).
---

# Liquid glass

`corporate/liquid-glass.js` gives an element a glass layer under its content. Its styles are the `.lgx` rules near the
end of `corporate/v2.css`.

## How it works

- **Chromium.** The backdrop is refracted by an SVG filter built for the element's exact size and corner radius.
  - A canvas draws a displacement map. Red holds the sideways shift, green the up/down shift, and 128 means no shift.
  - Inside a rim band (`bezel`), the shift points to the centre and grows towards the edge on a circular profile, like
    light through a rounded glass edge. The middle stays clear.
  - The map is applied three times at slightly different strengths, one pass for each colour channel, and the passes
    are blended back together. This gives a faint colour split at the rim (`split`).
  - `ResizeObserver` redraws the map whenever the element changes size. Never stretch one fixed map over elements of
    different sizes: the old `#liquid` filter in the page `<svg class="lg-defs">` did that, and its rims looked uneven.
- **Safari and Firefox** cannot use SVG filters in `backdrop-filter`. They get blur, saturation and brightness without
  refraction. Never put `url(#…)` into the only `backdrop-filter` declaration: Firefox drops the whole property and
  the element ends up with no blur at all. The layer sets `--lgx-bf` from JS and keeps a plain blur as the CSS default.
- **Everywhere**, the layer adds:
  - an inset rim with a bright top edge;
  - a sheen on the upper half;
  - a soft specular highlight (`.lgx-s`) at `--lgx-mx` / `--lgx-my`, which follows the pointer on devices with a mouse.

## Use

```html
<script src="corporate/liquid-glass.js?v=…" defer></script>
```

```js
LiquidGlass.attach(el, {
  radius: 20,              // px; by default the element's own border radius, capped at half its height
  bezel: 16,               // px, width of the refracting rim
  depth: 22,               // px, how far the rim bends the backdrop
  blur: 2.5,               // px, a little blur on top of the refraction
  split: .35,              // 0..1, colour split at the rim
  tint: 'rgba(255,255,255,.3)'   // colour laid over the glass
});
LiquidGlass.refracts;      // true where real refraction runs (Chromium)
```

On this site the script attaches by itself:
- the header capsule `.hd > .grid` on wide screens (`bezel 11`, `depth 18`);
- the menu button `.hd .menu-btn` on narrow screens.

It is included on every page that has the `.hd` header. When a new page gets that header, add the script there too.

## Rules that keep it looking right

- **Keep children clear of the rim.** Give the element padding of at least `bezel` minus a few px around anything solid
  inside it. Otherwise the bent backdrop shows as a second ring around that child. This happened with the Contact pill
  at the right end of the header, and capsule padding `8px 8px 8px 24px` fixed it.
- **Hide the element's own glass.** When the layer is on, the element gets the `lgx-on` class. Hide its old
  `::before` glass and background so the two do not stack (see the `.lgx-on` rules in `v2.css`).
- **Tint for the header theme.** The header layer is light over light pages. On a dark ground (`.hd.dark` / `.hd.tint`)
  it takes a deep violet tint, `rgba(26,6,58,.3)`, and a weaker rim, so white labels stay legible.
- **Refraction needs something behind it.** Over flat white there is nothing to bend. Judge the glass over the hero
  video, the pharmacy and the greenhouse.
- **Check in a browser.** Take a Chromium screenshot of the header at a few scroll positions; `work/qa/` has the
  scripts. Look at the rim and at the gap around the Contact pill.

## Matching React Bits' GlassSurface

The site has no React, so `LiquidGlass.attach` plays the part of GlassSurface. Its props map like this:

- `distortionScale` → `depth`. GlassSurface's −180 is about `depth: 34` here, the header's value.
- The red, green and blue offsets → `split`.
- `displace` → `blur`.
- `backgroundOpacity` → `tint` alpha. Keep it high on this site: the header must stay legible over the busy blocks.
- `borderRadius` → `radius`.

GlassSurface's `shape` (a logo as the glass outline) and `backdrop` (an image drawn under the glass where SVG
refraction is missing) are not implemented.

## Pill menu (corporate/pill-nav.js)

The menu on top of the glass, in the manner of React Bits' PillNav:

- **Hover fill**: a pill of colour rises under a label, and the label rolls up to its copy.
- **Bounce and stretch**: on hover a GSAP `elastic.out` spring briefly widens the item, then settles it.
- **Dot**: marks the current page (`aria-current="page"`). On the home page it marks the block on screen.
- **Intro**: the logo comes in first, then the items one by one.

It runs on wide screens only and is included on every page with the header.
