---
name: Astrasana Holding AG
description: Corporate site of a vertically integrated Swiss pharmaceutical and cannabis group, light and precise, with the holding violet as a fine signature.
colors:
  holding-violet: "#431291"
  holding-violet-deep: "#330e6f"
  violet-night: "#1A063A"
  violet-mid: "#5A22B3"
  violet-soft: "#7E52CC"
  lavender-1: "#eee9f4"
  lavender-2: "#ddd4e9"
  lavender-3: "#bdaed5"
  lilac-wash: "#F3EDFC"
  paper: "#ffffff"
  paper-2: "#f7f6f8"
  ink: "#231f20"
  ink-2: "#47423f"
  ink-3: "#77716e"
  near-black: "#0B0218"
  rule: "#e4e0e7"
  rule-2: "#cdc6d4"
typography:
  display:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(46px, 7.4vw, 118px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(38px, 4.9vw, 76px)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(22px, 1.9vw, 30px)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body-small:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.2
rounded:
  button: "12px"
  card: "20px"
  photo: "24px"
  panel: "28px"
  pill: "999px"
spacing:
  gutter: "clamp(16px, 2.1vw, 32px)"
  page: "clamp(20px, 5.2vw, 80px)"
  section: "clamp(96px, 11vw, 168px)"
  max-width: "1680px"
components:
  button-primary:
    backgroundColor: "{colors.holding-violet}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: "0 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.violet-mid}"
    textColor: "{colors.paper}"
  link-arrow:
    textColor: "{colors.holding-violet}"
    typography: "{typography.label}"
    height: "44px"
  partner-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.near-black}"
    rounded: "{rounded.photo}"
    padding: "clamp(24px, 2.4vw, 36px)"
  news-card:
    backgroundColor: "{colors.holding-violet}"
    textColor: "{colors.paper}"
    rounded: "{rounded.photo}"
    padding: "clamp(24px, 2.4vw, 36px)"
  nav-pill:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
---

# Design System: Astrasana Holding AG

## 1. Overview

**Creative North Star: "The Swiss Dispensary"**

A Swiss dispensary is quiet, white and exact: labelled drawers, a clean counter, one coloured seal on every package. That is the system. White ground and near-black type carry the pages; the holding violet appears the way a seal does, small and certain, on a link, a button, a caption, a single word lit as it is read. Precision is shown through spacing, alignment and real evidence (licences, places, people), never through decoration.

Density is low and the pace is deliberate: one idea per fold, generous section spacing (clamp(96px, 11vw, 168px)), a 12-column grid with a 1680px ceiling. Motion is part of the material, not garnish: headlines rise line by line from a mask, text arrives out of a light blur, films are played by the scroll, and pages slide over one another when the menu is used. Every movement settles with one long, soft landing (cubic-bezier(.16,1,.3,1)) and switches off for reduced motion.

The system rejects what PRODUCT.md rules out: large saturated violet fields on the corporate pages, glass (3D-rendered) signifiers, invented figures, patient-facing promises, and the generic SaaS landing-page grammar of kickers, numbered sections and identical icon cards.

**Key Characteristics:**
- White and near-black dominate; violet is a signature, not a surface.
- Montserrat for display, DM Sans for text; no third family.
- Real photography and real documents as the imagery.
- Motion that is scrubbed by the scroll and always lands softly.
- One clear action per section, one button shape (12px corners).

## 2. Colors

A clinical white page with one deep, confident violet and a quiet family of lavenders around it.

### Primary
- **Holding Violet** (#431291): the Astrasana Holding colour from the styleguide. Links, the primary button, quote text, active states, the filled pill in the header. Never a large field on the corporate pages.
- **Violet Seal Deep** (#330e6f): pressed and hover states of violet elements.

### Secondary
- **Violet Night** (#1A063A), **Mid Violet** (#5A22B3), **Soft Violet** (#7E52CC): the steps of the violet gradient used only inside news cards, the homepage film and the dark 3D story chapters; Soft Violet also marks the short rule before a quoted name.

### Neutral
- **Paper** (#ffffff) and **Paper Two** (#f7f6f8): page and quiet surfaces.
- **Ink** (#231f20), **Ink Two** (#47423f), **Ink Three** (#77716e): headings, body, secondary text.
- **Near-Black Violet** (#0B0218): headings and card text on inner pages.
- **Lavender One to Three** (#eee9f4, #ddd4e9, #bdaed5) and **Lilac Wash** (#F3EDFC): placeholder portraits, the faint gradient at the foot of partner cards, rare tinted surfaces.
- **Rule** (#e4e0e7) and **Rule Two** (#cdc6d4): hairlines and dividers.

### Named Rules
**The Seal Rule.** Holding Violet covers at most a tenth of any corporate screen. Its rarity is what makes it read as a signature.

**The Own-Colour Rule.** Group companies keep their own signifier colours and are never swapped. Partner logos are shown tinted Holding Violet on partner cards by the client's choice; this is the single, deliberate exception to "logos are never recoloured" and applies to partner cards only.

## 3. Typography

**Display Font:** Montserrat (with ui-sans-serif, system-ui)
**Body Font:** DM Sans (with ui-sans-serif, system-ui)

**Character:** a geometric display face set large and tight, over a calm humanist text face; the contrast is in size and weight, not in a second display style.

### Hierarchy
- **Display** (500, clamp(46px, 7.4vw, 118px), 1): page titles and the homepage hero; balanced wrap.
- **Headline** (500, clamp(38px, 4.9vw, 76px), 1.05): section headlines; they rise line by line from a mask.
- **Title** (500, clamp(22px, 1.9vw, 30px), 1.15): card titles, company names, the country names on Companies (much larger there, up to 112px, sticky on wide screens).
- **Body** (400, 17px, 1.6): running text, held to about 65–75 characters per line.
- **Body Small** (400, 15px, 1.6): card descriptions, captions, roles.
- **Label** (600, 15px, 1.2): buttons and arrow links, normal case.

### Named Rules
**The No-Kicker Rule.** No small uppercase letter-spaced labels above headings, and no caps-styled dates or tags. Labels and dates are set in normal case.

**The Two-Family Rule.** Montserrat and DM Sans only. No mono, no serif, no new family for "character".

## 4. Elevation

The system is flat by default. Depth comes from tonal steps (white to lilac wash), from scale and from motion, not from resting shadows. Shadows appear only as a response to state, and the header's liquid glass is the one material layer.

### Shadow Vocabulary
- **Hover lift** (`box-shadow: 0 30px 60px -34px rgba(67,18,145,.4)`): partner cards on hover, with a 4px rise.
- **Portrait lift** (`box-shadow: 0 40px 80px -50px rgba(67,18,145,.55)`): the quoted person's photograph.
- **Header glass** (layered inset highlights with a soft outer shadow): the header pill only.

### Named Rules
**The Flat-At-Rest Rule.** Cards have no outline and no shadow at rest. If a card needs a shadow to be seen at rest, the layout is wrong, not the card.

## 5. Components

### Buttons
- **Shape:** 12px corners on every button, whatever its width (a full pill read as a different shape on a short and on a full-width button). The pill stays only for the header capsule and its Contact, small tags (3D) and the "Scroll down" hint.
- **Primary:** Holding Violet fill, white label, 52px high, 26px side padding, arrow after the label.
- **Hover / Focus:** fill lightens to Mid Violet and the arrow moves 4px to the right; a 2px violet focus ring with 3px offset.
- **On dark or imagery:** white fill with violet label (About us on the globe block, the form buttons, the header Contact on dark sections).
- **Secondary:** Lilac Wash fill with violet label, same size and corners (All articles).

### Arrow Links
- Montserrat 600, Holding Violet, a 16px arrow that slides on hover; at least 44px tall so they work as touch targets.

### Cards
- **Partner cards:** white fading to Lilac Wash at the foot, 24px corners, no outline, no resting shadow; violet-tinted logo sized by area so every mark has the same visual weight; near-black title and text; Website link at the foot. On phones the Partners grid becomes one sideways-swiped row.
- **News cards:** the violet gradient with grain, white text, a logo or photo plate at the top, "Read more" at the foot; the first six articles show, a button reveals the rest.

### Navigation
- A floating pill of liquid glass with the holding logo; items in DM Sans 14px; the current item carries a violet filled pill that follows the reader through the homepage blocks. About Us opens a narrow list (About Us 3D, Team & Career). On phones a full-screen menu with Montserrat 26px items. Clicking a menu item slides the new page up over the old one.

### Quote
- A lilac quotation mark that drops in, the quoted words filling from pale to Holding Violet as they are read, the photograph opening from below, the name after a short Soft Violet rule.

### Directory (Companies)
- Country name very large on the left, held in place while its companies scroll by on the right; each company a quiet card with its licence links.

## 6. Do's and Don'ts

### Do:
- **Do** keep Holding Violet (#431291) to links, buttons, quotes and small details, under a tenth of the screen.
- **Do** use real photography, real places and the published licences as the evidence on every page.
- **Do** give every interactive element a 44px touch target and a visible focus state.
- **Do** land every motion with cubic-bezier(.16,1,.3,1) and provide a reduced-motion state that shows the final layout.
- **Do** use the flat brand signifier only, in its own colours, with clear space at least its own height.

### Don't:
- **Don't** use large saturated violet fields on the corporate pages, as PRODUCT.md says: "The brand purple is used sparingly (captions, links, small details), never as large saturated fields." (The homepage film and news cards are the deliberate exceptions.)
- **Don't** use the glass (3D-rendered) signifier image on the website.
- **Don't** add small uppercase letter-spaced kickers, numbered section markers or caps-styled dates.
- **Don't** publish invented figures, testimonials or the brochure's placeholder revenue and margin numbers.
- **Don't** write to patients: no therapeutic promises, no efficacy claims, no calls to use a product.
- **Don't** use bouncy or elastic easing; overshoot reads as a toy.
- **Don't** put outlines or resting shadows on cards.
