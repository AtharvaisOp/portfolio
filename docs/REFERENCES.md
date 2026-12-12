# REFERENCES — Phase 1 research

Status: **approved 2026-12-12** (all 8 principles kept; red = terracotta `#E0704F`; display = Barlow Condensed). Inspected 2026-12-12 in a real browser (desktop + 375px mobile). "Verified" = read from computed styles / page; everything else is labelled as opinion.

## 1. Primary picks

### Meer Mohsin — meermohsin.me
- **Verified:** black `#000` bg; colours white + deep reds `#990000` / `#D60407`; self-hosted fonts named `light-font`, `regular-font` plus a gothic script `ruthie` for accent words ("LEGACY", "3D WEB"); 4 `<canvas>` (WebGL); page ≈ 18,000px tall; console errors on load (`Model failed to load`), leftover lorem ipsum, contact form asks for phone number.
- **Observed:** scroll-driven chapters ("Tension / Immersion / Impact" sticky bar), huge cropped hero word that reveals on scroll, thin red diagonal rules, gothic script vs. clean sans contrast. Mobile keeps the cropped-word hero; long scroll-jacked story.
- **Take:** black + blood-red palette; the clash of a sharp display face with a decorative accent face; sticky section ticker; big cropped type.
- **Leave:** 18k px of scroll before you reach facts; WebGL dependency; broken/placeholder content. A recruiter can't find projects fast.

### Kirk Sinner — kirk-sinner.framer.website (free Framer template)
- **Verified:** white bg, single accent `#FF2E31`; fonts **DM Mono** (labels, dominant) + **DM Sans** (both SIL OFL — free to use); ~7,800px; wordmark is artwork, not live text.
- **Observed:** 3-label top bar (role / year / handle); giant wordmark; then a stack of full-bleed rounded image cards, each just *client name + one-line tagline*; clients & services as plain mono lists; footer = links + email. Mobile: same, stacked — clean.
- **Take:** one accent colour doing all the work; mono labels as the "system voice"; project list as big visual rows with a one-line hook; plain-text lists instead of skill bars.
- **Leave:** white bg (you're dark); relies on strong photography you don't have per project.

### JuicyLads — framer marketplace template (preview: super-takeaways-242161.framer.app)
- **Verified:** font **Barlow Semi Condensed** (OFL); one-screen hero, no scroll on preview; colour theme swaps (red on marketplace thumbnail, olive/lime on preview); nav items have duplicated letters = rolling-text hover.
- **Observed:** a 3D rotating, sticker-covered juice box spinning *in front of* a giant wordmark; pill-shaped nav; illustrated mascot top-right.
- **Take:** **object in front of the giant name** — this is exactly your "my cutout between the letters" idea; rolling-text hover on nav; a mascot/sticker as a personality hit.
- **Leave:** full-page 3D object (heavy, needs custom art); colour-swapping for its own sake.

### Brittany Chiang — brittanychiang.com (credibility anchor)
- **Verified:** Next.js (`__NEXT_DATA__` present); bg `#0F172A`; **Inter** only; accent teal `#5EEAD4`; ~3,950px total.
- **Observed:** two-column: sticky left (name, role, one-liner, section nav, socials), scrolling right (About → Experience → Projects). Everything a recruiter needs is reachable in one scroll.
- **Take:** the *information architecture* — role and links above the fold, experience/projects one scroll away, short page.
- **Leave:** the look (very widely copied; reads generic now).

## 2. Inspiration matrix

| | Meer | Kirk | JuicyLads | Brittany | Your scored concepts |
|---|---|---|---|---|---|
| Visual identity | gothic, cinematic | loud single colour | maximal, illustrated | calm, corporate-dark | 10 > 9 ≈ 7 |
| Layout | scroll chapters | wordmark + image rows | one-screen poster | sticky 2-col | layered hero |
| Typography | sans + gothic script | DM Mono + DM Sans | condensed sans | Inter | serif + mono + display |
| Colour | black + blood red | white + `#FF2E31` | lime/red swaps | navy + teal | near-black + red/terracotta |
| Interaction | WebGL, scroll reveal | hover on cards | spinning 3D object, rolling text | hover highlight on rows | cutout in type |
| Motion | heavy | light | medium-heavy | light | medium |
| Navigation | hamburger only | none (one page) | pills | sticky section links | 4 items, visible |
| Storytelling | mood first | work first | brand first | facts first | — |
| Recruiter speed | slow | medium | n/a | **fast** | — |
| Build cost | high | low | high | low | medium |

## 3. Recurring themes
1. **Giant name as the hero** (Meer, Kirk, JuicyLads, your concepts 1/2/4/10). Universal across your taste.
2. **Red on dark** (Meer `#D60407`, Kirk `#FF2E31`, you chose red over lime).
3. **Monospace as the system voice** — small uppercase labels (Kirk, concepts 9 and 10).
4. **Something in front of the type** — 3D box (JuicyLads), face (Meer), your cutout.
5. **Two-voice typography** — a neutral face + one with character (Meer script, concept 10 serif italic).

## 4. Where your preferences conflict
| Conflict | Resolution I propose |
|---|---|
| Love of mood/scroll-story (Meer) vs. recruiters needing facts fast | Mood lives in the hero + transitions; facts (role, projects, resume, contact) reachable in ≤1 scroll and from the nav. |
| "Minimalism isn't for me" vs. Kirk's sparse page | Take Kirk's *colour discipline*, not its emptiness — fill space with mono system details (concept 9/10). |
| Sticker funk (7/10) vs. "too funky" | Stickers as a **dose**: a few placed objects (chess knight, crosshair) near the hero / About, not a theme. |
| Heavy 3D/WebGL (Meer, JuicyLads) vs. performance + ₹0 | Fake depth with a layered PNG cutout + CSS transforms; no WebGL in v1. |

## 5. Principles to carry into Phase 2
1. **Your name is the poster.** Giant display wordmark with your blazer cutout layered between letters.
2. **One loud red, everything else near-black and off-white.** Exact hue TBD (between `#FF2E31` and terracotta).
3. **Mono is the system voice.** Labels, metadata, nav numbers in monospace.
4. **A second voice with character** — serif italic *or* a decorative accent face, used sparingly.
5. **Facts within one scroll.** Role, featured work, experience, resume, contact always quick to reach; nav visible (your 2/5).
6. **Funk is seasoning.** A handful of sticker objects + playful microcopy; never on recruiter-critical text.
7. **Depth without WebGL.** Layering, CSS motion, reduced-motion fallback.
8. **No fake numbers.** Only verifiable facts (CGPA, ratings, real links).

## 6. Not pursued
Kai Marlow, Creatie, Made by Hart, About Sen — see Phase 0 table in chat. Dejia Jetombi: domain does not resolve. Quang Dinh: loading gate before content. Crazy UI (Lucas Martin template): image-grid needs photography.

## 7. Licensing notes so far
DM Mono, DM Sans, Barlow Semi Condensed, Inter: SIL Open Font License (free, commercial OK). Framer templates: studied only, nothing copied.
