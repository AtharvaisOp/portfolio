# Atharva Ghuge — portfolio

Static Astro site. Design rules: `DESIGN.md`. Everything else: `docs/` (start with `docs/PROJECT_STATE.md`).

```
npm install
npm run dev       # http://localhost:4321 (drafts visible)
npm run build     # production build in dist/ (drafts excluded)
npm run check     # types + content schemas
npm test          # unit tests
```

**Update content:** edit files in `src/content/` and push (how-to table: `docs/CONTENT_SCHEMA.md` §9).
**Never commit private data** (phone number, NDA details, offer letters). `private/` is git-ignored.
