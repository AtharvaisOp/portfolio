# POLISH — Phase 9

Status: **first pass done 2026-12-12; awaiting owner review.**

## Done
| Area | Change | Checked how |
|---|---|---|
| Hero fit | Stage 720→620px max, photo 420→380px: name, photo, intro and both buttons now fit a 1440×900 screen | Screenshot 1440×900 |
| Mobile hero | Second sticker moved off the name onto the photo; sticker text never wraps | Screenshots 375 and 320 wide |
| Image weight | Fallback image WebP instead of PNG; `dist/` 7 MB → 1.2 MB; hero sends 8–38 KB AVIF | Build output |
| Home bio | Was cut mid-sentence; now the full bio | Screenshot |
| Footer | Removed double spacing above "Say hi" | Screenshot |
| Hero heading | Screen readers heard "AtharvaGhuge"; space added | Accessibility tree |
| Focus | Featured project cards show a focus ring on the whole card; no outline flash on `<main>` after the skip link | Code review |
| Reflow | No horizontal scroll at 320px | Script: `scrollWidth == clientWidth` |
| Keyboard | Tab order starts with the skip link; arrow keys move stickers 8px; "tidy up" appears | Script in browser |
| Mobile menu | Opens, Esc closes, focus returns to Menu | Script in browser |
| Drag | Pointer drag moves sticker, tidy-up resets | Real drag in browser |

## Not checked yet (Phase 11 will)
- `prefers-reduced-motion` rendering (CSS rule exists, not emulated)
- Print layout of `/resume` (print CSS exists, not previewed)
- Automated contrast/axe scan, Lighthouse scores, real phones

## Ideas parked (need owner OK — they add scope)
- Section headings fade up once on scroll (DESIGN.md allows it)
- `StickerPeel` easter egg (React Bits, needs React + GSAP)
- Tag-chip filtering on /work (only worth it past ~12 projects)
