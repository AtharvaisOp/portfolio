# CMS — browser editing proposal (Phase 13)

Status: **live (owner approved 2026-12-13).** https://atharva-portfolio.atharvaghuge2006.workers.dev/admin/

## Use it
1. Open `/admin/` → **Sign In Using Access Token** (not "Sign In with GitHub": that needs an OAuth server we deliberately don't run).
2. The prompt links to GitHub's token page. Create a **fine-grained** token: repository `AtharvaisOp/portfolio` only, permission **Contents: read and write**, expiry e.g. 90 days. Paste it. It stays in this browser only.
3. Edit → **Save**. That commits to `main`; GitHub Actions checks it and deploys (~1 min). If the check fails (Actions tab shows a red X), the live site is unchanged — fix the field and save again.
4. Lost/expired token: revoke it at github.com → Settings → Developer settings → Fine-grained tokens, make a new one.

## As built (differs from the proposal)
- The CMS script is loaded from unpkg, **pinned to 5.7.5 with a sha384 integrity hash** (verified identical to the npm file). Self-hosting was dropped: Sveltia lazy-loads its chunks, fonts and locales from unpkg/jsdelivr anyway, so a local copy would still need those hosts. No npm dependency added.
- `/admin/*` CSP (in `public/_headers`) replaces the site CSP; verified under `wrangler dev`: login screen renders with 0 console/CSP errors. Public pages unchanged (`'self'` only).
- `docs/project-template.mdx` moved out of `src/content/projects/` so it doesn't appear as an entry.
- Saving a YAML file drops its `#` comments; rules that lived in comments (NDA wording, no phone, sticker limits) are repeated as form hints.
- Not tested: an actual save (needs the owner's token). The config was validated by Sveltia at startup and every existing field is covered by a form field (checked by script), so a save won't drop data.


Goal (from `docs/CONTEXT.md`): edit portfolio content from a browser, no code, ₹0, site stays static and Git-based.

## Options checked (2026-12-13)
| | Sveltia CMS 5.7.5 | Keystatic 0.6.10 |
|---|---|---|
| Licence / cost | MIT, free | MIT, free |
| Runs as | One static page `/admin` (2.6 MB JS, self-hosted from npm) | Needs server routes (Astro SSR adapter) for GitHub mode, or Keystatic Cloud |
| Fits "static only" (ADR) | **Yes** | No — adds a server/adapter |
| GitHub sign-in | Personal access token pasted at sign-in (no OAuth app, no extra server) | GitHub App + server |
| Edits our files as they are | Yes: YAML files + Markdown/MDX frontmatter | Yes, but its own schema code |

**Recommendation: Sveltia CMS.**

## How it would work
- `https://…/admin` → sign in with a fine-grained GitHub token (owner creates it: repo `AtharvaisOp/portfolio` only, "Contents: read & write"). The token stays in the owner's browser; nothing is stored on the site.
- Forms for: projects (title, summary, stack, tags, links, cover image, body), profile, experience, education, certifications, achievements, skills, stickers. Field limits mirror `src/content.config.ts`.
- **Save = a commit to `main`** → GitHub Actions runs the full check → deploys in ~1 min. A bad edit (too long, wrong date, missing field) fails the check and never goes live; the live site stays as it was.
- Drafts: set status to draft in the form; drafts never build.

## What changes in the repo
- `public/admin/index.html` + `public/admin/config.yml` + Sveltia's JS copied from `node_modules` at build (no CDN script).
- `public/_headers`: `/admin/*` gets its own CSP allowing `connect-src https://api.github.com` (the rest of the site keeps `'self'` only) and `X-Robots-Tag: noindex`; `robots.txt` disallows `/admin`.
- `@sveltia/cms` added as an exact-pinned devDependency; e2e test that `/admin` loads with no CSP errors.

## Risks
- Anyone can open `/admin`, but without a token for this repo they can't change anything.
- A leaked token = someone could push to the repo. Use a fine-grained token scoped to this one repo with an expiry; revoke it in GitHub settings if lost.
- Sveltia's schema doesn't enforce every Zod rule (e.g. "archived can't be featured"); the CI check catches those before deploy.
