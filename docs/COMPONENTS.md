# COMPONENTS — Phase 7

Status: **approved 2026-12-12.** Rule from ADR-005: native platform first; a library gets in only if it clearly beats the native version. Result: **no UI or animation library in v1.** All components are Astro components + CSS; three tiny scripts.

## 1. Libraries considered
| Source | Licence (checked 2026-12-12) | Verdict | Why |
|---|---|---|---|
| React Bits (223 components) | MIT **+ Commons Clause**: free to use in a site; may not redistribute the components themselves | **Not in v1** | Needs React (~60 KB) per island; its look (glows, aurora, glass) fights the paper/sticker system. One real fit, `StickerPeel`, needs GSAP + an image sticker; parked as a possible later easter egg |
| Magic UI | MIT | No | React + Tailwind + Motion; SaaS-landing aesthetic |
| shadcn/ui | MIT | No | React + Tailwind; app UI, not editorial |
| Aceternity UI | Free tier + paid Pro | No | Paid tier violates ₹0 rule; same SaaS look |
| Uiverse | MIT | Reference only | Copy-paste CSS snippets; may borrow a technique, never a component wholesale |
| Lenis (smooth scroll) | MIT | **No** | Scroll hijacking hurts accessibility and feels template-y |
| Motion / GSAP | MIT / GSAP free licence | No | CSS + ~1 KB of pointer code covers everything below |
| Lucide icons | ISC | **Yes, as copied SVG** (copy, arrow, menu, close) | No package; paste the 4–5 paths inline |
| Simple Icons | CC0 | **Yes, as copied SVG** (GitHub, LinkedIn) | Brand marks used only to link to those profiles |

**Update 2026-12-13:** owner asked for React Bits **DitherVeil** on the hero photo. Ported to vanilla TS (no React) in `src/scripts/veil.ts`; later the same day reworked into a HalftoneReveal hybrid (lime dots, raw WebGL2, `ogl` removed). Also ported that day: TextPressure (`src/scripts/pressure.ts`), LogoLoop (`src/components/LogoLoop.astro`, CSS only) and TargetCursor (`src/scripts/target.ts`). Licence note: React Bits is MIT + Commons Clause; using it in this site is allowed, but the port's source sits in a public repo — if that is ever challenged, move the file out of the repo or rewrite the shader.

## 2. Component decisions
| Component (DESIGN.md / SITEMAP.md) | Build | JS? | Notes |
|---|---|---|---|
| Pill nav + rolling-text hover | CSS: text duplicated in a `::after`, slides up on hover/focus | No | Static under `prefers-reduced-motion` |
| Mobile menu sheet | Native `<dialog>` + `showModal()` | ~0.3 KB | Built-in focus trap, Esc, inert background; returns focus to Menu |
| Hero wordmark + cutout photo | Astro `<Image>` (AVIF/WebP, fixed sizes, `fetchpriority="high"`) layered between two copies of the wordmark via z-index | No | Cutout PNG prepared once (see §5) |
| Fact-stickers (draggable) | Astro component + `stickers.ts` | ~1.2 KB | §3 |
| Tag / serif stickers, taped note, tape strip | Pure CSS (tape = rotated pseudo-element with a subtle SVG noise mask) | No | |
| Status strip | `<dl>` grid | No | Mono labels |
| Spec table (/work) | Real `<table>`; rows become cards under 768px via CSS | No | Keeps table semantics for screen readers |
| Tag chips (/work) | Plain labels in v1; filtering added only past ~12 projects | No | Avoids JS until needed |
| Archived projects | `<details>` / `<summary>` | No | |
| Case-study section index | Sticky `<nav>` with anchor links; top "Jump to" list on mobile | No | No scroll-spy |
| Annotated screenshot | `<figure>` + absolutely positioned `<figcaption>` notes; stack below the image on mobile | No | |
| Copy email | `<button>` + `navigator.clipboard.writeText`, `aria-live` "Copied" | ~0.3 KB | The email link works without JS |
| Page transitions | CSS cross-document View Transitions (`@view-transition { navigation: auto; }`) | No | Browsers without support just navigate normally; off under reduced motion |
| Entrance motion (hero) | CSS keyframes, staggered with `--i` custom property, once | No | DESIGN.md `--d-hero`, `--e-pop` |
| Scroll reveals | **None** | — | Content must not wait to appear; recruiters skim |
| Grid / grain texture | CSS gradients (48px grid on hero + status only) | No | No image request |
| 404 | Same components, one sticker: "this page went for chai" | No | Copy finalised in Phase 10 |

**JS total: ~1.8 KB gzipped on home, ~0.6 KB elsewhere** (budget in TECH_STACK.md: 15 KB / 5 KB).

## 3. Signature interaction — "the desk"
The hero fact-stickers can be picked up and moved. It's the one playful moment, and it proves front-end craft without a library.

- **Pick up:** pointer down → sticker lifts (scale 1.04, tilt eases toward 0°, offset shadow grows). `setPointerCapture`, `touch-action: none` on stickers only so the page still scrolls elsewhere.
- **Drag:** `transform: translate()` only (no layout); clamped to the hero box; a 4 px threshold separates a drag from a click, so linked stickers still open on click.
- **Drop:** settles with `--e-pop` and a new random tilt within ±6°.
- **Keyboard:** each sticker is focusable; arrow keys move 8 px (Shift = 32 px); a visible hint in the mono voice: "psst — you can move these".
- **Tidy up:** a small button appears after the first move; returns all stickers to their spots. Positions are not saved (reload = tidy).
- **Reduced motion:** dragging still works; lift/settle animations are off.
- **No JS:** stickers sit where the CSS puts them. Nothing breaks.
- **Accessibility:** purely decorative movement, so WCAG 2.5.7 (dragging alternative) isn't triggered, but keyboard movement is provided anyway; sticker content is ordinary text, read in DOM order.

## 4. Easter eggs (small, optional, from CONTEXT.md)
- Chess sticker: "rapid 673 · chess.com ↗" links to the public profile; value comes from `stickers.yaml` (no live API call).
- Valorant sticker: "valorant · college team tryouts" with a crosshair glyph.
- Console message for curious devs: one line + GitHub link. No more.

## 5. Assets still needed
| Asset | Source | Owner action |
|---|---|---|
| Hero cutout (blazer photo, background removed) | Free options: `rembg` (MIT, runs locally) or Canva's background remover (your Canva plan) | Pick one in Phase 8 |
| Project screenshots | Run each project locally / live demo and capture | Phase 10 |
| OG image | Generated at build from the hero layout | Phase 11 |
