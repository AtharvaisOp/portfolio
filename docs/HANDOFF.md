# HANDOFF — for the next agent

Last updated: 2026-12-13, Phase 12 live. Run `git status` for uncommitted work.

## 1. The job
Personal portfolio for Atharva Ghuge (3rd-year B.Tech CE, SAKEC Mumbai; backend intern at sidnl.ai). Built through a 13-phase process; the owner approves each phase before the next starts. Phases 0–8 are done and approved.

| Phase | Status | Output |
|---|---|---|
| 9 Polish | done | `docs/POLISH.md` |
| 10 Resume & content | done | `docs/RESUME_LINKEDIN.md`; Canva edits deferred by owner — don't re-ask |
| 11 Optimization | done | `docs/OPTIMIZATION.md` |
| 12 Deploy | done | live + auto-deploy working, `docs/DEPLOY.md` |
| 13 Evolution | done | `docs/RUNBOOKS.md`, browser CMS at `/admin/` (`docs/CMS.md`) |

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
- Pages: `/`, `/work`, `/work/[slug]`, `/about`, `/resume` (links `/resume.pdf`, printed by `scripts/resume-pdf.mjs` at build), `/404`, `robots.txt`, sitemap.
- Hero photo: `src/assets/hero-cutout.png` (rembg `isnet-general-use` from `D:\Atharva\Photo's\Blazzer.png`, cropped).

Commands: `npm run dev` · `npm run build` (also writes dist/resume.pdf) · `npm run check` · `npm test` · `npm run test:e2e` (Playwright + axe, uses installed Chrome, port 4321) · `npm run og` (share image). Preview config: `.claude/launch.json` (`npx astro preview --port 4321`). Node 26 is installed; pnpm is not (we use npm).

## 4. Code quality — rules for every change
1. **Gate before any commit or deploy** — all must pass, in this order:
   `npm run check` (0 errors, 0 warnings) → `npm test` → `npm run build` (11 pages + `dist/resume.pdf`) → `npm run test:e2e` (34/34, 0 axe violations). Paste the result lines in your phase summary; never say "should pass".
2. **Smallest complete change.** Reuse what exists (`src/lib/content.ts`, components, tokens). No new dependency for a few lines; any new dependency gets exact pin (`-E`), a row in `docs/TECH_STACK.md` with licence, and must be free.
3. **Content is data.** Career facts live only in `src/content/` and pass the Zod schemas; never hard-code them in pages. Unknown fact → `status: draft` + ask the owner.
4. **Design.** `DESIGN.md` wins over code. Use tokens from `src/styles/tokens.css`; no raw colours/fonts/spacing, no UI libraries, no frameworks (ADR-008).
5. **CSP-safe JS.** Only small vanilla modules in `<script>` tags that Astro bundles to files. No inline scripts/handlers, no third-party scripts, no `eval`. Change `public/_headers` only with a reason recorded in `docs/OPTIMIZATION.md`.
6. **Accessibility is not optional.** Keyboard + reduced-motion paths for anything interactive; one `h1` per page; new pages go into the `pages` list in `tests/site.spec.ts`.
7. **Tests with logic.** New branching logic or scripts get a test (vitest for `src/lib`, Playwright for behaviour). Fix failing tests at the cause; never skip, loosen or delete an assertion to go green.
8. **Comments** explain *why* only. Known limits use `// shortcut: <limit>, <when to upgrade>`.
9. **Secrets & privacy.** No tokens, account IDs or `.env` in git; deploy secrets live in GitHub Actions secrets / Cloudflare only. Before every push: `git grep -nFf private/phone.txt` must print nothing (the number lives only in git-ignored `private/phone.txt`) and `private/` must stay ignored.
10. **Commits.** Small, one concern each, imperative subject, end with the `Co-Authored-By` line the session gives you. Commit only when the owner OKs it; never force-push, never rewrite history.
11. **Docs move with code.** Update `docs/PROJECT_STATE.md` + this file's phase table at the end of every phase.

## 5. Shipping a change (site is live)
Make the change → §4 gate locally (plus `git grep -nFf private/phone.txt` → nothing) → commit → `git push` to `main`. GitHub Actions reruns the gate and deploys to Cloudflare automatically; check with `gh run watch`. If plain `git push` returns 403, push with `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push` (the machine's git credential store has a different GitHub login than `gh`). Manual fallback: `$env:SITE_URL="https://atharva-portfolio.atharvaghuge2006.workers.dev"; npm run build; npm run deploy`.

## 5b. Phase 12 — Deploy (implementation guide, done — kept for reference)
**Two owner approvals are required, asked separately:** (a) creating the public GitHub repo, (b) promoting to production. The owner creates/logs into the Cloudflare account themself; agents never create accounts, enter passwords, or add a card. If Cloudflare asks for a card → stop, fall back per `docs/COST.md`.

Steps (smallest working path):
1. **Repo** (after approval a): `gh repo create AtharvaisOp/<name> --public --source . --push`. Before pushing, run the §4 gate and the phone grep. Ask the owner for the repo name (suggest `portfolio`).
2. **Wrangler config** — add `wrangler.jsonc` (once it exists, the owner's global rule says use Wrangler, not `cf`):
   ```jsonc
   {
     "name": "atharva-portfolio",
     "compatibility_date": "<today>",
     "assets": { "directory": "./dist", "not_found_handling": "404-page", "html_handling": "auto-trailing-slash" }
   }
   ```
   No Worker script is needed (assets only). Add `wrangler` as an exact-pinned devDependency and a `"deploy": "wrangler deploy"` script.
3. **SITE_URL** — build with `SITE_URL=https://atharva-portfolio.<subdomain>.workers.dev` (the owner's subdomain shows after login). Without it canonical/OG/sitemap point at localhost. Add a test or build-time assert that fails if `dist/index.html` contains `localhost` when `CI` is set.
4. **Local verification first:** `npx wrangler dev` → check in the browser: `/about` and `/work/kagaz` resolve, an unknown path returns the 404 page with status 404, response headers include the CSP/HSTS from `public/_headers`, and the console shows **no CSP violations** on every page (`astro preview` never tested `_headers`). Run `npm run test:e2e` against it by setting `baseURL` if needed.
5. **Preview deploy:** `npx wrangler versions upload` gives a preview URL without touching production. Share it with the owner; rerun the checks there, plus Lighthouse mobile on `/`.
6. **Production** (after approval b): `npx wrangler deploy`. Then: open the live URL, check headers with `curl -sI`, submit nothing anywhere (no Search Console etc. without the owner).
7. **CI (optional, ask):** GitHub Actions on push to `main`: `npm ci` → gate → `wrangler deploy` with `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` as repo secrets the **owner** creates (scoped token: Workers Scripts edit only). `ubuntu-latest` has Google Chrome, so `resume-pdf.mjs` and e2e tests work; otherwise `PW_CHANNEL=chromium` after `npx playwright install --with-deps chromium`.
8. **Record** in `docs/DEPLOY.md`: URLs, how to redeploy, how to roll back (`wrangler rollback`), where secrets live (names only). Update `docs/COST.md` (₹0) and the phase table.

Done = live URL serves all 11 pages + `/resume.pdf`, headers verified, no console/CSP errors, canonical URLs use the real domain, owner approved.

## 6. Gotchas
- Astro 7: `z` from `astro/zod`, loaders from `astro/loaders`; Zod 4 (`z.url()`, `z.email()`).
- `@astrojs/check` supports TypeScript ≤ 6; don't bump to TS 7.
- `npm audit`: 5 moderate in svgo/css-what (build-time only, our own SVGs). Not exploitable here; recheck on Astro updates.
- Sticker tilt: CSS `rotate: var(--tilt-drop, var(--tilt))`; script only sets `--tilt-drop` and `translate`.
- `SITE_URL` env var sets the canonical/sitemap domain; defaults to localhost until deploy.
- CMS: `public/admin/config.yml` must cover every content field (else CMS saves drop it); `/admin/*` has its own CSP in `public/_headers`.
- Other agents may push to `main` too: `git pull --rebase` before pushing.
- `astro preview` allows only one instance: tests reuse the server on :4321.
- CSP is strict (`script-src 'self'`): never add inline `<script>` (JSON-LD data blocks are fine) or third-party scripts without updating `public/_headers`.
- Screenshots in the in-app browser: set viewport with `resize_window` (1440×900 desktop, `mobile` preset); reset to `desktop` after.
- Canva: resume design `DAHV8CQuIAo` (owner's account) — export via Canva MCP; never put its PDF in git.
