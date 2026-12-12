# COST — ₹0 budget ledger

Status: **approved 2026-12-12 (Phase 5).** Re-verified at deployment (Phase 12). Spent so far: **₹0**. Accounts created so far: **none**.

| Need | Choice | Price | Free limits that matter | If a limit is hit | Card needed? |
|---|---|---|---|---|---|
| Hosting + CDN + HTTPS | Cloudflare Workers static assets, Free plan | ₹0 | Static asset requests free and unlimited (Cloudflare pricing docs, checked 2026-12-12); Worker script requests 100k/day (not used) | Free plan stops serving Worker code; no charge | To verify at signup (Phase 12) |
| Domain | `*.workers.dev` subdomain | ₹0 | — | — | No |
| Code hosting | GitHub, public repo | ₹0 | — | — | No |
| CI/CD | GitHub Actions on a public repo | ₹0 | Free for public repos | — | No |
| Dependency updates | Dependabot | ₹0 | — | — | No |
| Framework + tools | Astro, TypeScript, Vitest, Playwright, ESLint, Prettier, pnpm, Wrangler | ₹0 | Open-source licences (TECH_STACK.md) | — | No |
| Fonts | Barlow Condensed, DM Sans, DM Mono, Instrument Serif | ₹0 | SIL OFL 1.1 | — | No |
| Images | Your own photos + project screenshots, optimised at build | ₹0 | No runtime image service | — | No |
| Analytics (optional, Phase 11) | Cloudflare Web Analytics (cookieless) or none | ₹0 | — | — | No |
| Design work | Claude (existing access), canvas artifact | ₹0 extra | — | — | No |

**Rules that keep it at ₹0**
- No payment method is added to any provider. Without one, nothing can bill.
- No free trials, credits or "Pro" features are used.
- Nothing optimises images or renders pages at request time.
- A paid custom domain is optional and future; the site must work without it.

**Known risks**
- A provider changes its free tier → the site is plain static files; move hosts (Phase 13 runbook).
- Cloudflare signup asks for a card → stop and pick Vercel Hobby or GitHub Pages instead (both card-free); record the change here.
