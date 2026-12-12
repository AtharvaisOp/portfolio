# OPTIMIZATION — Phase 11

Status: **done 2026-12-13, awaiting owner approval.** Measured locally against `astro preview` with installed Chrome.

## Lighthouse 12 (lab)
| Page | Mobile perf / a11y / best / SEO | Desktop | Mobile LCP | CLS | TBT |
|---|---|---|---|---|---|
| `/` | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0 | 0 ms |
| `/work/kagaz` | 99 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 1.7 s | 0 | 0 ms |
| `/about` | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 2.0 s | 0 | 0 ms |

Remaining notes Lighthouse raises: render-blocking CSS (one small stylesheet; inlining it would break the strict CSP) and font chain depth. Not worth chasing at 98+.
After the run: cover images and the About portrait switched to `loading="eager" fetchpriority="high"` (they are the LCP element).

## Weight
- `dist/` ≈ 1.2 MB total (mostly responsive image variants; a visitor downloads one).
- Client JS: 3 small module files (menu, stickers, copy-email). No framework runtime.
- Hero photo: 8–38 KB AVIF depending on screen.

## Accessibility (WCAG 2.2 AA)
- `tests/site.spec.ts`: axe-core on all 11 pages × desktop + mobile → **0 violations**.
- Fixed during this phase: logo link's accessible name didn't contain its visible text "AG." (`label-content-name-mismatch`).
- Also tested: one `h1` per page, no console errors, no horizontal scroll at 320px (fixed `/resume` overflow), keyboard sticker movement with reduced motion, mobile menu focus return.

## Security
- `public/_headers`: CSP `default-src 'self'; script-src 'self'` (scripts emitted as files via `vite.build.assetsInlineLimit: 0`), `style-src 'self' 'unsafe-inline'` (needed for per-sticker position style attributes; no user content exists), `frame-ancestors 'none'`, `form-action 'none'`, HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP. `/_astro/*` cached 1 year immutable.
- **Not yet verified in a real header environment** — `astro preview` ignores `_headers`. Verify with `wrangler dev` / the preview deploy in Phase 12 (check console for CSP errors).
- No forms, no cookies, no third-party requests, no analytics.
- `npm audit`: 5 moderate, build-time only (svgo/css-what), unchanged.
- Tests assert the phone number never appears on `/`, `/about`, `/resume`, and that drafts aren't built.

## SEO
- Per-page title, description, canonical, Open Graph + Twitter large card.
- Share image `public/og.png` (1200×630) generated from the real hero: `npm run og` while preview runs.
- `Person` JSON-LD on the home page (name, job title, GitHub, LinkedIn, Mumbai, college).
- `sitemap-index.xml` (drafts excluded), `robots.txt` pointing to it.
- Canonical/OG URLs use `SITE_URL`; **must be set at deploy** or they point at localhost.

## Resume PDF
- `npm run build` = `astro build` + `scripts/resume-pdf.mjs` → `dist/resume.pdf` (A4, 1 page, text-selectable, no phone number). `/resume` links to it.
- Needs Chrome on the build machine (GitHub's Ubuntu runners have it; or set `PW_CHANNEL=chromium` after `npx playwright install chromium`).

## Commands
`npm run build` · `npm test` (unit) · `npm run test:e2e` (Playwright + axe; needs a build and starts/reuses preview on :4321) · `npm run og`
