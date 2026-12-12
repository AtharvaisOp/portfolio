# ARCHITECTURE — Phase 5

Status: **approved 2026-12-12.** Why each choice was made: `DECISIONS.md`. Versions: `TECH_STACK.md`. Money: `COST.md`.

## 1. One-line summary
A static Astro site built from Markdown/MDX + structured content in Git, deployed as plain files to Cloudflare's CDN. No server, no database, almost no JavaScript.

```
 content/ (Git: YAML + MDX)  ──►  Astro build (Zod-validated, images optimised, pages rendered)
                                          │
                                          ▼
                               dist/  (HTML, CSS, tiny JS, AVIF/WebP, fonts, sitemap, _headers)
                                          │  wrangler deploy (CI)
                                          ▼
                     Cloudflare Workers static assets  →  https://<name>.workers.dev
```

## 2. Rendering strategy
| Option | Used? | Why |
|---|---|---|
| Static generation (SSG) | **Yes, everything** | All content known at build time |
| Islands (client JS) | 3 small ones | Sticker drag (home), mobile menu, copy-email |
| Server-side rendering | No | No per-request data |
| Incremental regeneration | No | Rebuild on push is seconds |
| React Server Components | n/a | Not a React app |
| Edge functions | No | Nothing dynamic. A Worker script can be added later without changing hosting |

Every page is complete HTML at first byte, so content works with JS disabled; JS only enhances.

## 3. Project layout (created in Phase 8)
```
src/
  content/        collections: projects, experience, profile, skills… (schema in Phase 6)
  components/     Nav, Hero, Sticker, TapedNote, StatusStrip, SpecTable, Annotation, Footer…
  layouts/        Base (head, nav, footer), CaseStudy
  pages/          index, work/index, work/[slug], about, resume, 404
  styles/         tokens.css (from DESIGN.md §10), base.css
  scripts/        stickers.ts, menu.ts, copy.ts   (the only client JS)
  lib/            pure helpers: sorting, featured selection, dates (unit-tested)
public/           favicon, _headers, robots.txt, resume.pdf
tests/            unit (vitest), e2e + a11y (playwright)
docs/             all project docs
```
Separation: content never in components; components never fetch; pages only compose; tokens are the only source of design values.

## 4. Data flow
1. Author edits a file in `src/content/` and pushes.
2. Build validates every entry against its Zod schema; an invalid or private field **fails the build** (nothing half-published).
3. Pages query collections (`published`, sorted by `order`/date, `featured` for home).
4. Metadata (title, description, canonical, OG image, JSON-LD) is generated per page from the same entry (Phase 11).
5. Output is static; CI runs checks, then deploys.

## 5. Delivery and caching
- Hashed assets (`/_astro/*`): `Cache-Control: public, max-age=31536000, immutable` via `_headers`.
- HTML: Cloudflare default (`max-age=0, must-revalidate` + ETag) so a deploy is visible immediately.
- Security headers (CSP, HSTS, etc.) in the same `_headers` file (Phase 11). Static pages mean a hash- or `'self'`-based CSP with no nonces or runtime.

## 6. Environments and deployment
| Env | Trigger | URL | Indexed? |
|---|---|---|---|
| Local | `pnpm dev` | localhost | — |
| Preview | Pull request | Cloudflare preview URL | **No** (`noindex` header on non-production) |
| Production | Merge to `main` | `<name>.workers.dev` | Yes |

CI (GitHub Actions, free on a public repo): install → typecheck → lint → unit → build → e2e + axe → deploy. Rollback: redeploy a previous Worker version from the dashboard or `wrangler rollback`. Details in Phase 12.

## 7. Dependency strategy
- Fewest packages that do the job; every runtime dependency is recorded in `TECH_STACK.md` with a reason.
- Dev-only tooling is fine; client-side dependencies need an ADR.
- Lockfile committed; Dependabot weekly; `pnpm audit` in CI.

## 8. What would change this architecture
| Future need | Change |
|---|---|
| Browser-based editing (owner wants it later) | A Git-based CMS writing to the same files (Phase 6 picks one); still static |
| Contact form | One Worker endpoint + rate limit, or a free form relay; recorded as a new ADR |
| Heavy interactive demo | An Astro island (React allowed) on that page only |
| Provider terms change | Move `dist/` to another static host (Phase 13 runbook) |
