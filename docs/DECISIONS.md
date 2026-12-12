# DECISIONS — architectural decision records

Design decisions live in `CONTEXT.md`, `REFERENCES.md`, `DESIGN_EXPLORATION.md`, `DESIGN.md`, `SITEMAP.md`. This file records engineering decisions. Format: context → decision → consequences. Status: ADR-001…007 **approved 2026-12-12**.

## ADR-001 · Astro instead of Next.js
**Context.** The approved site (SITEMAP.md) is ~6 page types, all content known at build time, no logins, no user data, no server features. Interactivity is small: draggable stickers, a mobile menu, a copy-email button. Owner's initial preference was Next.js; the brief asks to evaluate.

| | Astro 7.5 | Next.js 16.5 (static export) |
|---|---|---|
| JS shipped by default | **0 KB**; only islands that need it | React runtime + router on every page (tens of KB gzipped) |
| Static output | Native, the default | `output: 'export'`; loses ISR, middleware, image optimisation |
| Content collections + schema validation | **Built in** (Zod 4) | Hand-rolled or a third-party lib |
| MDX case studies | Official integration | Supported |
| Build-time image optimisation | **Built in** (sharp) | Needs a loader or a third-party package on static export |
| Use React components (React Bits) | Yes, as islands, only where used | Yes, everywhere |
| Portability | Plain HTML/CSS/JS in `dist/`; any host | Same for static export |
| Résumé signal | Shows judgement: right tool, measurable perf | More common on CVs |

**Decision.** Astro, static output. React only if a Phase 7 component justifies it, as an island.
**Consequences.** Less hydration, easier 95+ Lighthouse; Zod schemas come free with content collections. Next.js stays the answer if the site ever needs server features at scale. Owner's Next.js experience still shows through ChitraPramaan.

## ADR-002 · Cloudflare Workers (static assets) for hosting
**Context.** Need ₹0, HTTPS, CDN, custom security headers (CSP etc. for Phase 11), previews, rollbacks, no surprise bills.

| | Cloudflare Workers static assets (Free) | Vercel Hobby | GitHub Pages |
|---|---|---|---|
| Static requests | **Free and unlimited** (Cloudflare Workers pricing page) | 1M CDN requests, 100 GB transfer / month, then paused up to 30 days | Soft 100 GB/month |
| Custom response headers (CSP, HSTS…) | **Yes**, `_headers` file | Yes, `vercel.json` | **No** (meta-tag CSP only) |
| Commercial use | Allowed | Hobby = personal, non-commercial (a personal portfolio qualifies) | Not for commercial sites |
| Free subdomain | `*.workers.dev` | `*.vercel.app` | `*.github.io` |
| Previews / rollback | Preview URLs + version rollback | Yes | No previews |
| Over-limit behaviour | Free plan stops, no charge | Paused, no charge | May be throttled |

Cloudflare's docs now steer new projects to Workers static assets rather than Pages (Pages remains supported: 500 builds/month, 20,000 files, 100 header rules on Free).

**Decision.** Cloudflare Workers static assets, Free plan, `<name>.workers.dev`. No Worker script unless a real need appears.
**Consequences.** Full header control for the security phase; deploy config is a `wrangler.jsonc` (so Wrangler is the deploy tool, per the owner's Cloudflare rule). Because the build output is plain static files, moving to Vercel, Netlify or GitHub Pages is a config change, not a rewrite (migration notes in Phase 13).

## ADR-003 · Plain CSS with DESIGN.md tokens, no Tailwind
**Context.** DESIGN.md is a custom token set; Astro scopes component styles natively.
**Decision.** One `tokens.css` (DESIGN.md §10) + scoped `<style>` per component. No Tailwind, no CSS-in-JS.
**Consequences.** Zero CSS framework dependency; tokens are the only source of values. Revisit only if a chosen component library forces Tailwind (none planned).

## ADR-004 · No server, database, auth or contact form
**Context.** SITEMAP.md: email + links only; content in Git.
**Decision.** 100% static. No API routes, DB, auth, CMS backend in v1.
**Consequences.** Tiny attack surface (Phase 11 security is mostly headers + dependencies). The browser CMS (owner wants it near completion) must be Git-based to keep this property — decided in Phase 6.

## ADR-005 · Native platform before libraries
**Decision.** Mobile menu = native `<dialog>` (built-in focus handling, Esc to close). Copy-email = `navigator.clipboard`. Sticker drag = small vanilla TypeScript with pointer + keyboard support. Motion = CSS transitions/keyframes. Motion/GSAP/Radix/React are deferred to Phase 7 and must beat the native option to get in.
**Consequences.** Near-zero client JS; every library addition is a recorded decision.

## ADR-006 · Build-time images and self-hosted fonts
**Decision.** Astro's image pipeline (sharp) generates AVIF/WebP at fixed sizes at build time; nothing optimised at request time (no free-tier image quotas to exceed). Fonts self-hosted from Fontsource packages (OFL), subset to Latin, preloaded for the display face only.
**Consequences.** Predictable cost (₹0) and no layout shift from images/fonts.

## ADR-007 · Version policy
**Decision.** Use the latest stable release of each package that has been out ≥ 2 weeks at install time; pin exact versions via the committed `pnpm-lock.yaml`; Dependabot proposes updates weekly; majors are upgraded deliberately, one at a time.
**Consequences.** Reproducible builds; no day-old releases in production.

## ADR-008 · No UI or animation library in v1
**Context.** Phase 7 compared React Bits, Magic UI, shadcn/ui, Aceternity, Uiverse, Lenis, Motion, GSAP against the DESIGN.md component list (`docs/COMPONENTS.md`).
**Decision.** Every component is Astro + CSS; client JS is three vanilla scripts (stickers, menu, copy ≈ 1.8 KB). Icons are pasted SVG (Lucide ISC, Simple Icons CC0). React Bits is MIT + Commons Clause (fine to use in a site, not to redistribute) and stays parked for a possible `StickerPeel` easter egg.
**Consequences.** No React, Tailwind or animation runtime shipped; the signature interaction is our own code (a résumé point). Adding a library later = new ADR.
