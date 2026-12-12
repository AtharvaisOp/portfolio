# HANDOFF — for the next agent

Last updated: 2026-12-13, end of Phase 11. Run `git status` for uncommitted work.

## 1. The job
Personal portfolio for Atharva Ghuge (3rd-year B.Tech CE, SAKEC Mumbai; backend intern at sidnl.ai). Built through a 13-phase process; the owner approves each phase before the next starts. Phases 0–8 are done and approved.

| Phase | Status | Output |
|---|---|---|
| 9 Polish | done | `docs/POLISH.md` |
| 10 Resume & content | done | `docs/RESUME_LINKEDIN.md`; Canva edits deferred by owner — don't re-ask |
| 11 Optimization | **done, awaiting approval** | `docs/OPTIMIZATION.md` |
| 12 Deploy | next | **ask owner** before creating the GitHub repo and before production deploy; Cloudflare Workers static assets via `wrangler.jsonc`; if signup needs a card, fall back to Vercel Hobby / GitHub Pages (`docs/COST.md`) |
| 13 Evolution | later | runbooks: add project, change host, browser CMS (Sveltia/Keystatic) |

## 2. Hard rules (from the owner's brief — do not break)
- **₹0.** No paid tools, trials, templates, or card-on-file. Record any service in `docs/COST.md`.
- **Never invent** credentials, employers, metrics, contributions, dates. Unknown → leave it out or mark the entry `status: draft` and ask.
- **Privacy:** phone number never on the site, in `src/`, or in git. NDA: sidnl.ai described only as its public homepage does ("quick-commerce analytics platform"); no clients, internals, metrics. `private/` and `gpt images/` are git-ignored.
- **Ask before:** creating a GitHub repo or any consequential GitHub action, publishing to production, anything affecting identity/design/architecture/privacy/budget.
- **Approval per phase.** End each phase with a short summary and one approval question.
- Owner preferences: dark only; playful-to-meme tone on the surface, plain facts for recruiter content; no pronouns on the site; obvious nav.
- Working style the owner set: "Ponytail" — smallest complete change, no speculative abstractions; end replies with what was skipped/unchecked.

## 3. How the code works
- `src/content/` — all career data (YAML + MDX), validated by `src/content.config.ts` (strict Zod; unknown fields fail the build). Spec: `docs/CONTENT_SCHEMA.md`.
- `src/lib/content.ts` — `visible()` (drafts never ship in prod), sorting, date formatting. Tests: `src/lib/content.test.ts`.
- `src/components/` — Hero (wordmark + cutout + draggable stickers), Sticker, StatusStrip, TapedNote, SpecTable, Nav (native `<dialog>` mobile menu), Footer (copy-email), Icon (inline Lucide paths).
- `src/scripts/stickers.ts` — drag/keyboard/tidy-up logic.
- `src/styles/tokens.css` — DESIGN.md §10 tokens; `base.css` — globals and utility classes.
- Pages: `/`, `/work`, `/work/[slug]`, `/about`, `/resume` (print = PDF for now), `/404`, `robots.txt`, sitemap.
- Hero photo: `src/assets/hero-cutout.png` (rembg `isnet-general-use` from `D:\Atharva\Photo's\Blazzer.png`, cropped).

Commands: `npm run dev` · `npm run build` (also writes dist/resume.pdf) · `npm run check` · `npm test` · `npm run test:e2e` (Playwright + axe, uses installed Chrome, port 4321) · `npm run og` (share image). Preview config: `.claude/launch.json` (`npx astro preview --port 4321`). Node 26 is installed; pnpm is not (we use npm).

## 4. Phase 9 checklist (polish)
See `docs/POLISH.md` for what was done and what's left.

## 5. Gotchas
- Astro 7: `z` from `astro/zod`, loaders from `astro/loaders`; Zod 4 (`z.url()`, `z.email()`).
- `@astrojs/check` supports TypeScript ≤ 6; don't bump to TS 7.
- `npm audit`: 5 moderate in svgo/css-what (build-time only, our own SVGs). Not exploitable here; recheck on Astro updates.
- Sticker tilt: CSS `rotate: var(--tilt-drop, var(--tilt))`; script only sets `--tilt-drop` and `translate`.
- `SITE_URL` env var sets the canonical/sitemap domain; defaults to localhost until deploy.
- `astro preview` allows only one instance: tests reuse the server on :4321.
- CSP is strict (`script-src 'self'`): never add inline `<script>` (JSON-LD data blocks are fine) or third-party scripts without updating `public/_headers`.
- Screenshots in the in-app browser: set viewport with `resize_window` (1440×900 desktop, `mobile` preset); reset to `desktop` after.
- Canva: resume design `DAHV8CQuIAo` (owner's account) — export via Canva MCP; never put its PDF in git.
