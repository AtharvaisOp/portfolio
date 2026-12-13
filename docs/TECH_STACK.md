# TECH_STACK — Phase 5

Status: **approved 2026-12-12.** Versions = npm `latest` on 2026-12-12; exact pins happen at install (ADR-007). Every licence below is free for this use.

## Adopt
| Package | Latest | Licence | Why |
|---|---|---|---|
| astro | 7.5.1 (7.x since Jun 2026) | MIT | Static site framework, content collections, image pipeline (ADR-001). Needs Node ≥ 22.23 |
| @astrojs/mdx | 8.2.0 | MIT | Case studies and future posts in MDX |
| @astrojs/sitemap | 3.7.8 | MIT | `sitemap.xml` from published pages only |
| zod | 4.6.7 (bundled by Astro) | MIT | Content schemas; comes with Astro, no separate install |
| sharp | 0.35.x (Astro optional dep) | Apache-2.0 | Build-time AVIF/WebP |
| typescript (strict) + @astrojs/check | 6.0.3 (check doesn't support TS 7 yet) · 0.9.12 | Apache-2.0 · MIT | Type checking `.astro` and `.ts`. TS 7 is the new native compiler: confirm `astro check` support at install, else latest 6.x |
| @fontsource/barlow-condensed, @fontsource-variable/dm-sans, @fontsource/dm-mono, @fontsource/instrument-serif | 5.3.1 | OFL-1.1 | Self-hosted fonts from DESIGN.md |
| vitest | 5.1.2 | MIT | Unit tests (content helpers, sorting, schema rules) |
| @playwright/test + @axe-core/playwright | 1.66.0 · 4.14.1 (installed) | Apache-2.0 · MPL-2.0 | E2E + axe checks, resume PDF, share image; uses installed Chrome (no browser download) |
| eslint + eslint-plugin-astro | 10.17.0 · 3.2.3 | MIT | Linting |
| prettier + prettier-plugin-astro | 3.10.2 · 1.1.2 | MIT | Formatting |
| ~~pnpm~~ npm 11 | bundled with Node | Artistic-2.0 | Package manager + `package-lock.json` (pnpm wasn't installed; npm avoids a global install) |
| ogl | 1.0.11 | Unlicense | Minimal WebGL for the hero dither veil (`src/scripts/veil.ts`); ~10 KB of it is bundled, home page only. Added 2026-12-13 |
| wrangler | 4.173.1 | MIT/Apache-2.0 | Deploy to Cloudflare Workers static assets (ADR-002) |
| GitHub Actions + Dependabot | — | free for public repos | CI checks, dependency updates |

## Deferred to Phase 7 (must beat the native option)
| Package | Latest | Licence | Would be for |
|---|---|---|---|
| @astrojs/react + react | 7.1.10 · 19.3.1 | MIT | Only if a React Bits component is chosen |
| motion | 15.0.2 | MIT | Only if CSS can't do the sticker physics |
| gsap | 3.15.1 | GSAP "Standard no-charge" licence (free, **not** open source) | Unlikely; one engine max |
| @radix-ui/* | e.g. dialog 1.3.4 | MIT | Unlikely; native `<dialog>` first |

## Not used (and why)
| | Reason |
|---|---|
| next | ADR-001 |
| tailwindcss 4.3.5 | ADR-003 |
| shadcn/ui | Needs React + Tailwind; conflicts with DESIGN.md-only styling |
| Any DB, auth, headless CMS | ADR-004 |

## Runtime footprint target
HTML + CSS for every page; JS only for: sticker drag (home), mobile menu (all pages, tiny), copy-email (footer). Budget: **< 15 KB gzipped JS on home, < 5 KB elsewhere** (measured in Phase 11).
