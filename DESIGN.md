# DESIGN.md — the authoritative design system

Status: **approved 2026-12-12 (Phase 3).** Direction: **C · Sticker desk, mixed with B · Field notes** (see `docs/DESIGN_EXPLORATION.md`). Preview: canvas page "Phase 3 · System" at https://claude.ai/artifact/V2eUGb4hctsmsHzpeEz5Ud.
If code and this file disagree, this file wins until it is changed on purpose.

---

## 1. Identity

**Philosophy — "a desk, not a dashboard."** The site feels like Atharva's desk: a loud name, a real photo, and a few things stuck to it that say who he is. Underneath, everything is organised like an engineer's notes. Fun is on the surface; the facts are always in order.

**Personality:** curious, playful, a bit meme-ish, technically serious when it counts.
**Positioning:** full-stack + AI engineer; third-year student now, engineer later. Nothing in the system says "student" visually, so it ages into graduate and beyond by changing content only.

**Creative principles** (from Phase 1, all approved)
1. Your name is the poster.
2. One loud colour (acid lime, since 2026-12-13; was terracotta); near-black and off-white do the rest.
3. Mono is the system voice.
4. A second voice with character (serif italic), one phrase at a time.
5. Facts within one scroll; nav always visible.
6. Funk is seasoning: stickers are placed, never wallpaper.
7. Depth without WebGL.
8. No fake numbers.

**Tone of voice**
| Where | Voice | Example |
|---|---|---|
| Stickers, nav, buttons, empty states, 404 | Playful, short, meme-adjacent | "Say hi", "the ones I'd demo at 2am", "404 · this page rage-quit" |
| Project facts, experience, education, resume | Plain, specific, verifiable | "Pins claim data to IPFS and anchors its fingerprint on Ethereum Sepolia." |
| Never | Corporate filler, hype, invented metrics | "Passionate, results-driven innovator", "20+ projects shipped" |

Rule: a joke never replaces a fact. If a sentence carries information a recruiter needs, it's plain.

**Anti-patterns** (rejected unless a specific rationale is written down)
Gradient washes; glassmorphism; glow; rounded-card bento grids; skill percentage bars; decorative animation on every section; generic hero copy; testimonials; fake metrics; emoji as icons; lorem ipsum anywhere public; loading screens before content (one exception: the terminal boot screen, §7); scroll-jacking; WebGL/3D in v1; custom cursor. Exceptions (owner, 2026-12-13): the hero photo's halftone (§5) is WebGL with a soft glow edge; a target cursor appears only over project lists (§7).

## 2. Colour

Dark only (owner preference). `color-scheme: dark`.

| Token | Value | Use |
|---|---|---|
| `--c-ground` | `#0B0B0C` | Page background |
| `--c-surface` | `#1B1A18` | Notes, panels, table rows on hover |
| `--c-raised` | `#26241F` | Pressed/active surface, tape |
| `--c-line` | `#2A2824` | Dividers (decorative, no contrast duty) |
| `--c-line-strong` | `#77726A` | Borders that identify a control (pill nav, outline button) |
| `--c-ink` | `#EDEAE4` | Primary text, paper stickers |
| `--c-ink-2` | `#C9C5BE` | Secondary text |
| `--c-muted` | `#9A968F` | Labels, metadata |
| `--c-accent` | `#C6F432` | Acid lime: wordmark, primary button, highlights, focus. Replaced terracotta `#E0704F` on 2026-12-13 (owner): two peer portfolios use orange/red, so terracotta read as a copy |
| `--c-on-accent` | `#0B0B0C` | Text on accent |
| `--c-grid` | `#1A1917` | 48px grid texture lines |

**Measured contrast (WCAG 2.x)**
| Text | on ground | on surface | on raised |
|---|---|---|---|
| ink | 16.39 | 14.48 | 12.91 |
| ink-2 | 11.44 | 10.11 | 9.02 |
| muted | 6.68 | 5.91 | 5.27 |
| accent | 15.35 | 13.57 | 12.10 |
| on-accent on accent | 15.35 | | |
| line-strong (UI, needs 3:1) | 4.12 | 3.64 | |

All text pairs pass AA (4.5:1). `--c-line` is decorative only; never the sole boundary of a control.

**Colour rules**
- Accent covers at most ~15% of a screen outside the hero. Never two accent-filled buttons side by side.
- No second accent colour. Status/semantic colours (error) only if a real form ever exists.
- Stickers are either paper (`ink` bg, `ground` text) or accent (`accent` bg, `on-accent` text). Nothing else.

## 3. Typography

All four families are SIL Open Font License (free, commercial use allowed). Self-host as subsetted WOFF2 in production (Phase 11).

| Role | Family | Weights | Notes |
|---|---|---|---|
| Display | Barlow Condensed | 800 (600 for small display) | Always uppercase, tight leading |
| Body | DM Sans | 400, 500, 700 | Everything you read at length |
| System | DM Mono | 400, 500 | Labels, nav, metadata, code, annotations |
| Character | Instrument Serif | 400 italic | One phrase per section, max |

**Type scale** (fluid; `rem` = 16px)
| Token | Size | Line height | Tracking | Family |
|---|---|---|---|---|
| `--t-hero` | `clamp(5.5rem, 22vw, 20.5rem)` | 0.84 | -0.01em | Display 800 |
| `--t-d1` | `clamp(3rem, 7vw, 6.5rem)` | 0.9 | 0 | Display 800 |
| `--t-d2` | `clamp(2.25rem, 4vw, 3.25rem)` | 0.95 | 0 | Display 800 |
| `--t-serif` | `clamp(1.5rem, 2.6vw, 3.25rem)` | 1.05 | 0 | Serif italic |
| `--t-lead` | `1.25rem` | 1.45 | 0 | Body |
| `--t-body` | `1rem` (17px ≥ 1024w) | 1.55 | 0 | Body |
| `--t-small` | `0.9375rem` | 1.5 | 0 | Body |
| `--t-mono` | `0.875rem` | 1.4 | 0 | Mono |
| `--t-mono-s` | `0.8125rem` | 1.4 | 0 | Mono (minimum size anywhere) |

Rules: body measure ≤ 68ch. Nothing below 13px. Headings follow document order (one `h1` per page — the name on home, the title elsewhere). Display text is real text, never an image. Mono labels are sentence case (not tracked caps).

## 4. Space, grid, layout

- **Spacing scale** (4px base): `--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 24 · `--s-6` 32 · `--s-7` 48 · `--s-8` 64 · `--s-9` 96 · `--s-10` 128.
- **Page gutter:** `clamp(16px, 4vw, 56px)`. **Max content width:** 1328px (1440 − 2×56).
- **Grid:** 12 columns, 24px gap ≥1024px; 6 columns, 16px gap below. Sections use whole-column spans.
- **Breakpoints:** `sm 480` · `md 768` · `lg 1024` · `xl 1280`. Mobile-first.
- **Section rhythm:** `--s-9` between sections on desktop, `--s-8` on mobile.
- **Grid texture (from B):** 48px lines in `--c-grid`, only behind the hero and status strip.

## 5. Shape, depth, imagery

- **Radii:** `--r-0` 0 (panels, tables, notes, images) · `--r-paper` 6px (paper stickers) · `--r-sticker` 14px (badge stickers) · `--r-pill` 999px (nav, buttons, tag stickers).
- **No blur shadows.** Depth comes from (a) surface steps, (b) the **sticker outline** `0 0 0 4px var(--c-ground), 0 0 0 6px <sticker colour>`, (c) **tape** (`--c-ink` at 20% opacity, 90×26px, rotated) on notes.
- **Tilt tokens:** `--tilt-note` ±0.5–1.5° · `--tilt-tag` ±2–5° · `--tilt-sticker` ±6–8°. Text inside any tilt stays horizontal-readable (≤8°).
- **Cutout photo:** transparent-background WebP/AVIF; sits in front of **both** name lines and behind the stickers. Explicit width/height to prevent layout shift.
- **Halftone photo (owner, 2026-12-13):** the cutout is printed as a 45° halftone in `--c-ink` (off-white) dots — lime stays on the name only (owner, 2026-12-13) on a WebGL2 canvas, clipped to the cutout's own alpha so the edge stays exact; a thin ink edge + soft glow (`drop-shadow`) follows that silhouette. The pointer swells the dots back into the real photo (lingers ~1s); a click sends a ring. The `<img>` stays in the DOM (alt text, LCP) and shows as-is without WebGL2. Code: `src/scripts/veil.ts` (hybrid of React Bits HalftoneReveal + DitherVeil, raw WebGL, no library).
- **Hero name:** set in Archivo Variable (`--f-press`; Barlow Condensed has no variable cut) at wght 800 / wdth 62 to match the poster. **Text pressure:** letters near the pointer ease toward wght 300 / wdth 88; a click sends a ripple. Screen readers get one `sr-only` “Atharva Ghuge”. Off under reduced motion. Code: `src/scripts/pressure.ts`.
- **Project imagery:** real screenshots only, square corners, 1px `--c-line` border, inside a note or detail page. No device mockups.
- **Icons:** inline stroke SVG, 1.8 stroke, round caps; source Lucide (ISC licence) or hand-drawn. Decorative icons `aria-hidden`.

## 6. Components (vocabulary, not the library)

Built in Phase 7–8; this defines what they look like.

| Component | Spec |
|---|---|
| **Pill nav** | DM Mono 14px, `--r-pill`, 1px `--c-line-strong` border, 44px min height; active = accent border + accent text; CTA "Say hi" = accent fill |
| **Button** | Primary: ink fill, ground text, pill. Secondary: 1px ink border. Accent fill reserved for nav CTA. Label in mono 14px with arrow glyph (↓ ↗ →) |
| **Fact-sticker** | Paper or accent, `--r-sticker`, sticker outline, tilt `--tilt-sticker`, icon + two mono lines. Must state a real fact or link somewhere. Max 4 per viewport desktop, 2 on mobile |
| **Tag-sticker** | Pill, 2px ink border, ground fill, mono 15px, tilt `--tilt-tag` |
| **Serif sticker** | Paper, `--r-paper`, Instrument Serif italic 26px — one per page |
| **Taped note** (featured project) | Surface fill, 6px accent top border, tape strip (see-through, faint vertical fibres, torn left and right ends via `clip-path`), tilt `--tilt-note`, display-600 title, one-line hook, mono stack line |
| **Status strip** (from B) | 3–4 cells, 1px line border, mono label + 18px value: Now / Also / Studying (/ Next) |
| **Spec table** (from B) | Archive list: `#` · Project · What it proves · Stack · Year · Links (bracketed mono `[repo]` `[live]` `[more]`, only those that exist; the title is the case-study link). Real `<table>` on desktop; stacked rows under 768px |
| **Release stamp** | Purpose: say at a glance whether a project is live, a testnet demo or archived. Anatomy: DM Mono 13px uppercase, 2px border in `currentColor`, `--r-paper`, rotated −4°; accent for Live/Testnet, muted for Archived. States: static, no motion. A11y: the word itself carries the meaning, colour is secondary; case study also spells it out in the meta list. Used on taped notes, the spec table and case study headers. Shown only when `release` is set |
| **Calendar leaf** | Purpose: show when a role started at a glance on About. Anatomy: 56px paper card, `--r-paper`, 1px `--c-line-strong`, tilted 1.5°; month in mono on an accent band, year in display type. States: static. A11y: `aria-hidden`; the date range stays as text beside it. Experience rows only |
| **Sticker peel** | Purpose: make the About stickers feel like real stickers. Anatomy: on hover the bottom-right corner lifts as a small fold, the back in `--c-ink-2` over a `--c-ground` corner, with a 1px shadow. States: rest (flat), hover (peeled). Motion: the fold scales out from the corner, `--d-base`, transform only; pointer devices only. A11y: decorative pseudo-element, nothing to announce; reduced motion shows it without the scale. Paper and accent stickers on About only; round pill tags don't peel |
| **Photo caption** | Purpose: one dry line on the hero cutout, like a caption pinned to a print. Anatomy: ink paper slip, ground text, Instrument Serif italic 16px, `--r-paper`, tilted 2°, on the photo's lower right edge above the name and below the stickers. States: static; rises in with the hero. A11y: plain text. Hidden below 768px, where the stickers need that space. Home hero only |
| **Edition tag** | Purpose: show the site is looked after, like a magazine's edition. Anatomy: outlined mono pill, `--c-line-strong` border, muted text, tilted −2°, beside the logo ("Ed. I · Winter '26"); the footer colophon opens with the long form. States: static. A11y: plain text. Nav from 1024px up; one source in `src/lib/edition.ts`, bumped only for a real redesign |
| **Receipt card** | Purpose: the résumé download as a till slip. Anatomy: ink paper, ground text, DM Mono 13px, dashed rules around format / print date / contents, primary Download button, "Keep this stub" footer, torn zig-zag bottom edge (`clip-path`), tilted 1°. States: static. A11y: real link, the facts are plain text. Print date = build date, because the PDF is printed on every build. Résumé page only, hidden in print |
| **Errata slip** (404) | Purpose: turn the 404 into a correction slip that points back into the site. Anatomy: surface paper, 1px `--c-line-strong`, `--r-paper`, tilted −0.8°; mono "p. 404 · For this page read one of these", then a numbered list of Home, Work, About, Resume with a one-line note each. States: static. A11y: real `<ol>` of links, 44px rows |
| **Annotation** (from B) | Mono 13px, 2px accent left rule, `key: value`; used on project detail pages to label screenshots. Case-study shots carry a numbered accent label ("Fig. 01") before the caption and thin printer's crop marks on the image's top corners |

## 7. Motion

**Philosophy:** motion explains layering and rewards attention; it never gates content. Everything is readable with no motion.

| Token | Value | Use |
|---|---|---|
| `--d-fast` | 120ms | Hover colour, focus |
| `--d-base` | 200ms | Buttons, nav, note lift |
| `--d-slow` | 320ms | Section reveals |
| `--d-hero` | 560ms | Hero entrance |
| `--e-out` | `cubic-bezier(.2,.8,.2,1)` | Default |
| `--e-pop` | `cubic-bezier(.34,1.56,.64,1)` | Sticker landing only |

**Choreography (home):** wordmark slides up (560ms) → cutout rises (stagger 80ms) → stickers drop with `--e-pop`, 60ms apart. Total ≤ 1s; content is in the HTML from the first paint.
**Boot screen (approved exception, 2026-12-13):** home only, once per browser session. Mono terminal lines (`$ npm run atharva` → `✓ ready`) appear over ~0.7s, then the screen wipes up (`--d-slow`) at 1s and the hero entrance starts. Pure CSS so it dismisses without JS; `pointer-events:none` and `aria-hidden`, the page is already rendered underneath; not shown under reduced motion. Component: `src/components/Boot.astro`.
**Hero stickers:** after landing they bob ±9px / 1.2° (4–6s, alternate); on scroll each drifts up and off in its own direction over the first 90vh (CSS scroll-driven animation, browsers without it just bob).
**Title morph:** a project's title on the home notes or the /work table morphs into its case-study heading and back (`view-transition-class: project-title`, `--d-slow`, `--e-out`); the heading skips blur-in so it arrives by the morph. Off with reduced motion.
**Reading progress (case studies):** a 2px `--c-accent` line on the top edge fills with the page scroll (CSS scroll timeline, no script, `aria-hidden`). Hidden where unsupported and under reduced motion.
**Hover:** notes straighten to 0° and lift 4px; stickers wiggle ±2° once; nav pills fill.
**Scroll:** native scrolling only. Optional fade-up (8px, `--d-slow`) for section headings, once.
**Signature interaction (candidate, decided in Phase 7):** stickers can be dragged around the hero (pointer) and nudged with arrow keys when focused; a "tidy up" button resets them.
**Animate only** `transform` and `opacity`. Never animate filters, blur or layout properties.
**`prefers-reduced-motion: reduce`:** no entrance, no wiggle, no drag inertia; stickers rendered at rest; hover = colour change only.

## 8. Interaction & accessibility (WCAG 2.2 AA)

- **Focus:** `outline: 2px solid var(--c-accent); outline-offset: 3px` on everything focusable; on accent backgrounds use `--c-ground` (ink on lime is ~1:1). Never removed.
- **Targets:** ≥44×44px (nav pills, buttons, stickers that are links).
- **Keyboard:** skip link first; logical tab order (nav → hero CTA → status → work); draggable stickers are also arrow-key movable and announce position.
- **Landmarks:** `header` / `nav` / `main` / `footer`; one `h1`.
- **Stickers:** decorative ones `aria-hidden`; fact ones readable as text in DOM order after the hero copy, so screen readers get facts without the chaos.
- **Touch:** no hover-only information; tilts and lifts are cosmetic.
- **Zoom/reflow:** works at 320px width and 200% zoom; hero wordmark scales with `--t-hero`, never overflows (overflow clipped on the hero only).
- **Loading:** no spinners for static content; images reserve space; fonts use `font-display: swap` with metric-matched fallbacks.

## 9. Governance

**Extending the system**
1. Need a new colour, size, radius or duration? First prove an existing token can't do it. If not, add the token here with a one-line reason, then use it.
2. New component: describe it in §6 (purpose, anatomy, states, a11y) before building.
3. New sticker: must carry a true fact or link; check the per-viewport limit.

**Adapting external components** (React Bits, Radix, etc.)
- Strip their styles; restyle with these tokens only. No library default colours, radii, shadows or fonts may ship.
- Must pass §8 unchanged (focus, keyboard, reduced motion). If it can't, don't use it.
- Licence recorded in `docs/COMPONENTS.md` before import.

**Acceptable vs unacceptable**
| ✅ | ❌ |
|---|---|
| 4 fact-stickers around the hero photo | Stickers scattered over the experience list |
| One serif italic phrase in a section intro | Serif italic headings everywhere |
| Accent on the wordmark, one CTA, active nav | Accent backgrounds on every section |
| Taped notes for 3 featured projects | Taped notes for all 20 archived projects (use the spec table) |
| "the ones I'd demo at 2am" as a section label | A meme in a project's problem statement |
| Real screenshot of Kagaz | Stock photo or AI-generated "dashboard" image |

## 10. Tokens (copy into code in Phase 8)

```css
:root{
  color-scheme: dark;
  --c-ground:#0B0B0C; --c-surface:#1B1A18; --c-raised:#26241F;
  --c-line:#2A2824; --c-line-strong:#77726A; --c-grid:#1A1917;
  --c-ink:#EDEAE4; --c-ink-2:#C9C5BE; --c-muted:#9A968F;
  --c-accent:#C6F432; --c-on-accent:#0B0B0C;

  --f-display:"Barlow Condensed","Arial Narrow",sans-serif;
  --f-body:"DM Sans",system-ui,sans-serif;
  --f-mono:"DM Mono",ui-monospace,monospace;
  --f-serif:"Instrument Serif",Georgia,serif;

  --t-hero:clamp(5.5rem,22vw,20.5rem); --t-d1:clamp(3rem,7vw,6.5rem);
  --t-d2:clamp(2.25rem,4vw,3.25rem);  --t-serif:clamp(1.5rem,2.6vw,3.25rem);
  --t-lead:1.25rem; --t-body:1rem; --t-small:.9375rem; --t-mono:.875rem; --t-mono-s:.8125rem;

  --s-1:4px; --s-2:8px; --s-3:12px; --s-4:16px; --s-5:24px; --s-6:32px;
  --s-7:48px; --s-8:64px; --s-9:96px; --s-10:128px;
  --gutter:clamp(16px,4vw,56px); --max:1328px;

  --r-0:0; --r-paper:6px; --r-sticker:14px; --r-pill:999px;
  --sticker-ring:0 0 0 4px var(--c-ground);

  --d-fast:120ms; --d-base:200ms; --d-slow:320ms; --d-hero:560ms;
  --e-out:cubic-bezier(.2,.8,.2,1); --e-pop:cubic-bezier(.34,1.56,.64,1);
}
```

### Additions (owner, 2026-12-13)
- **Logo rail (About):** the skills list from `skills.yaml` slides past as one gentle mono rail (~40 px/s) with Simple Icons glyphs (CC0), paused on hover/focus. The pause button was removed at the owner's request (2026-12-13), accepting the WCAG 2.2.2 gap for touch users. Code: `src/components/LogoLoop.astro`, pure CSS.
- **Reduced motion = calmer, not off (owner, 2026-12-13):** Windows “Animation effects: off” makes browsers report reduced motion, which had hidden every effect. Now: ambient motion (sticker bob/drift, entrances, blinking carets) stops; pointer-driven effects (text pressure, target cursor, photo reveal) stay; the boot screen fades instead of wiping; the logo rail runs at half speed. Elements opt in with `.motion-ok` (base.css).
- **Inertia scroll:** mouse-wheel input eases to its target (`src/scripts/glide.ts`, ~120 ms time constant), so notched wheels don't step. Skips ctrl-zoom, horizontal wheels, inner scroll boxes, touch; keyboard and scrollbar are native.
- **Rotating line:** the mono line under the name cycles the headline and current roles (`profile.yaml` + `experience.yaml`, no hand-written claims), 2.8 s each, blurring out and back in word by word; screen readers get the static headline. Code: `src/scripts/rotate.ts`.
- **Blur-in text (after React Bits BlurText):** headings, paragraphs and list items in `main` come into focus word by word (40 ms stagger, 8 px blur, small drop) the first time they scroll into view; longer or linked text blurs in as one block. Hero excluded (own entrance); the resume page is excluded too, so it loads in one go for recruiters (owner, 2026-12-13). Opt out with `data-noblur`. Reduced motion: focus pull without movement. Code: `src/scripts/blur.ts`.
- **Links:** anything leaving the site opens in a new tab (`rel=noopener`, screen readers hear "opens in a new tab"); internal pages, mailto and the resume PDF stay in the same tab.
- **Footer contact:** email + copy, a "Right now" line and "Ask me about" chips linking to the matching case studies (profile.yaml `contact`).
- **Case-study media:** a project can carry `demo` (short muted loop in `public/media`, cut from a screen recording, plays only while on screen, manual pause sticks, controls always shown) and up to four `shots` with one-line captions under the write-up. Third-party faces in recordings are blurred. A demo replaces the cover image.
- **Micro-interactions:** one vocabulary site-wide (base.css): buttons/pills lift 1px on hover (pointer devices) and sink to .96 on press; trailing arrows nudge the way they point (→ right, ↓ down, ↗ up-right); inline links redraw their underline on hover; project notes settle on press. Transform only, ≤200 ms; instant under reduced motion.
- **Mobile menu:** the burger’s three lines morph into an X as the sheet opens (circle reveal from the Menu button, links blur in staggered) and back on close; Esc, Close and “Say hi” all play the reverse before the dialog really closes. Reduced motion: fades. Code: `Nav.astro`, CSS keyframes + a 320 ms close timer.
- **Boot screen v2:** ~2.4 s — the command types out, three steps tick “ok”, “✓ ready”, a 2 px accent progress bar, LetterGlitch-style background (`src/scripts/glitch.ts`, Canvas 2D: dim scrambling mono letters, ink/lime flashes, pointer sparks, stops when the boot ends; calmer under reduced motion); plays on every arrival from outside the site and on reload, skipped for in-site trips home.
- **Target cursor (project lists only):** over the home project notes and the /work table, mouse users get four `--c-accent` brackets that spin while roaming and snap around the hovered project, with a mono label (“read the case study →”). Not on touch, not under reduced motion, keyboard focus ring unchanged. Code: `src/scripts/target.ts` (after React Bits TargetCursor).
