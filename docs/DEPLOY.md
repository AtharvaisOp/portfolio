# DEPLOY — Phase 12

Host: **Cloudflare Workers static assets** (free plan, `*.workers.dev`). Config: `wrangler.jsonc` (assets only, no Worker script). ₹0.

## Status (2026-12-13)
| Step | State |
|---|---|
| `wrangler.jsonc`, `deploy` / `deploy:preview` scripts, localhost guard | done |
| Local verification with `wrangler dev` | done — see below |
| Public GitHub repo | done — https://github.com/AtharvaisOp/portfolio (history scrubbed of the phone number before first push) |
| Cloudflare login (`npx wrangler login`, owner does it) | waiting for owner |
| Preview upload → owner checks it | not started |
| Production deploy | **needs separate owner approval** |

## Verified locally under `wrangler dev` (real Cloudflare asset server, workerd 1.20261208)
- `/`, `/about`, `/work/kagaz` → 200; `/resume.pdf` → application/pdf; `/og.png`, sitemap, robots → 200.
- Unknown path → **404** status with the "rage-quit" page.
- `/about/` and `/about.html` → 307 to `/about` (one canonical URL per page).
- All `public/_headers` headers present (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP); `/_astro/*` cached 1 year immutable.
- `BASE_URL=http://127.0.0.1:8787 npm run test:e2e` → **34/34 passed**: 0 axe violations, **0 console errors (so no CSP violations)**.

## How to deploy
```powershell
npx wrangler login                       # owner, once (browser sign-in)
$env:SITE_URL = "https://atharva-portfolio.<subdomain>.workers.dev"
npm run build                            # site + dist/resume.pdf
npm run deploy:preview                   # versioned preview URL, production untouched
npm run deploy                           # production (owner approval)
```
Both deploy scripts run `scripts/check-dist.mjs` first and refuse a build that still contains `localhost` URLs.

Test a deployed URL: `$env:BASE_URL = "<url>"; npm run test:e2e`.

## Roll back
`npx wrangler rollback` (pick the previous version) or redeploy an older commit.

## Gotchas
- `compatibility_date` must not be newer than the installed workerd supports (`2026-12-13` was rejected; using `2026-11-15`). Bump it together with Wrangler.
- `SITE_URL` must be the final domain at build time; changing domain = rebuild + redeploy.
- Secrets: none needed for manual deploys. CI (optional, later) needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` as GitHub repo secrets, created by the owner.
