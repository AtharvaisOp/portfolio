# RUNBOOKS — Phase 13

How to keep the portfolio current. Every change ships the same way:
**edit → `npm run check && npm test && npm run build && npm run test:e2e` → `git grep -nFf private/phone.txt` (prints nothing) → commit → push to `main`.**
GitHub Actions reruns the checks and deploys to Cloudflare in ~1 minute (`gh run watch`). A failed check never deploys.
Live: https://atharva-portfolio.atharvaghuge2006.workers.dev · Repo: https://github.com/AtharvaisOp/portfolio

**No code?** Use the browser editor at `/admin/` (`docs/CMS.md`): sign in with a GitHub token, edit, Save → live in ~1 min.

Asking an agent: "Read AGENTS.md, then <change>. Run the gate and push." That's enough.

---

## 1. Add a project
1. Copy `docs/project-template.mdx` to `src/content/projects/<id>.mdx` (`<id>` = URL slug, lowercase-dashes).
2. Fill the frontmatter. Limits the build enforces: `title` ≤ 60, `summary` ≤ 160, `proves` ≤ 90, `stack` 1–8 items, `tags` from `ai, web, backend, security, web3, tools, data, mobile`, links `https://` only.
3. Write the body under the template headings; delete headings you don't use. Only facts you can stand behind — no invented metrics.
4. Cover image (optional): put a PNG/JPG in `src/content/projects/images/` and add `cover: { src: ./images/<file>.png, alt: "<what it shows>" }`.
   Screenshot of a live site: `"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --window-size=1440,900 --screenshot=<out>.png <url>`.
5. `status: draft` while writing (never built in production) → `published` when ready. `featured: true` puts it on the home page (max 3 shown, by `order`).
6. Optional resume bullets: `resume: { include: true, bullets: [...] }` (max 4 × 200 chars) — they flow into `/resume` and `resume.pdf`.
7. Run the gate. The e2e test list in `tests/site.spec.ts` (`pages`) should get the new `/work/<id>` path.

## 2. Edit facts (job, education, skills, stickers…)
| What | File |
|---|---|
| Headline, bio, status strip, email, links, photo alt | `src/content/profile.yaml` |
| Jobs | `experience.yaml` |
| Degree, CGPA | `education.yaml` |
| Certificates / awards | `certifications.yaml`, `achievements.yaml` |
| Skills (also feeds the resume) | `skills.yaml` |
| Hero stickers (max 4 on home; each needs `detail` or `href`) | `stickers.yaml` |
Hide anything without deleting it: `status: draft` (or `archived` for projects — they move to the "Archived" list).
Dates are `YYYY-MM`. The schemas in `src/content.config.ts` reject typos and unknown fields, so a bad edit fails the build instead of going live.

## 3. Change the photo
1. Remove the background: `rembg i -m isnet-general-use in.jpg cut.png` (free; Python venv). Crop above anything in front of you.
2. Replace `src/assets/hero-cutout.png` (keep the name; used by home and About). Update `photo.alt` in `profile.yaml` (no pronouns).
3. Check the hero at 1440, 1024, 375 and 320 px wide — the face must not sit under "GHUGE" or a sticker. Positions: `.photo` translate in `src/components/Hero.astro`, sticker `spots` at the top of the same file.
4. With `npm run preview` running: `npm run og` regenerates the share image `public/og.png`.

## 4. Resume
`/resume` and `/resume.pdf` are generated from the content files on every build (one A4 page, no phone number). If the PDF spills onto page 2, trim bullets or adjust the `@media print` block in `src/pages/resume.astro`.
The recruiter PDF with the phone number lives only in Canva (design DAHV8CQuIAo) and `private/` — never in the repo.

## 5. Connect a custom domain (later; buying a domain costs money — owner decides)
1. Buy the domain anywhere; add it to Cloudflare (free plan) and switch its nameservers.
2. In `wrangler.jsonc` add `"routes": [{ "pattern": "example.com", "custom_domain": true }]`.
3. Change `SITE_URL` in `.github/workflows/deploy.yml` to `https://example.com`. Push. Canonical URLs, sitemap and share links follow.
4. Optionally keep `workers.dev` on, or set `"workers_dev": false` once the domain works.

## 6. Change host (if Cloudflare stops being free)
The site is plain files in `dist/` — any static host works. `public/_headers` is Cloudflare/Netlify syntax; on other hosts recreate those headers in their config.
- **GitHub Pages:** add a Pages workflow uploading `dist/`; headers can't be set (CSP/HSTS lost — acceptable fallback).
- **Vercel Hobby / Netlify free:** build `npm run build`, output `dist`; move headers to `vercel.json` / keep `_headers`.
Update `SITE_URL`, `docs/DEPLOY.md`, `docs/COST.md`.

## 7. Roll back a bad deploy
Fastest: `npx wrangler rollback` (choose the previous version). Then fix forward with a new commit, or `git revert <sha>` and push.

## 8. Update dependencies (every few months)
`npm outdated` → bump one package at a time with `npm i -E <pkg>@<version>` → gate. Rules: keep TypeScript ≤ 6 while `@astrojs/check` requires it; bump `compatibility_date` in `wrangler.jsonc` only with a Wrangler update (a future date is rejected). `npm audit` currently shows 5 moderate build-time-only issues (svgo/css-what) — not exploitable here.

## 9. Credentials
- Cloudflare API token: GitHub repo secret `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers"). Rotate: create a new token in the Cloudflare dashboard → `gh secret set CLOUDFLARE_API_TOKEN --repo AtharvaisOp/portfolio` → delete the old token.
- Account ID: secret `CLOUDFLARE_ACCOUNT_ID` (32 hex chars).
- Local `git push` 403: run `gh auth setup-git` once, or push with `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push`.

## 10. Browser CMS maintenance
- Forms live in `public/admin/config.yml`. **Any new field in `src/content.config.ts` must be added there too**, or saving through the CMS drops it. Check: every key in the content files appears in the config (script used in Phase 13 is easy to redo).
- Upgrade Sveltia: change the version in `public/admin/index.html`, download that exact file, compute `sha384` (`openssl dgst -sha384 -binary sveltia-cms.js | openssl base64 -A`), update `integrity`. Load `/admin/` under `wrangler dev` and confirm 0 console errors (new versions may need CSP hosts added to `/admin/*` in `public/_headers`).

