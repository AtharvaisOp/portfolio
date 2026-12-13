# CONTENT_SCHEMA — Phase 6

Status: **approved 2026-12-12.** Implements ADR-004 (static, Git-based). Schemas become Astro content collections with Zod in Phase 8; this file is their specification.

## 1. The one rule
**All career information lives in `src/content/`. Pages and components never contain career facts.** Changing a headline, adding a job or archiving a project means editing one file and pushing. No `.astro`, `.tsx` or CSS changes.

## 2. Where things live
```
src/content/
  profile.yaml            one file: you, right now
  stickers.yaml           the fact-stickers (home + about)
  skills.yaml             grouped skill lists
  projects/               one .mdx per project (frontmatter = data, body = case study)
    chitrapramaan.mdx
    kagaz.mdx
  experience.yaml         list of roles
  education.yaml          list
  certifications.yaml     list
  achievements.yaml       list
  posts/                  later: one .mdx per post (route hidden while empty)
  resume.yaml             which entries the resume uses, in what order
```
Lists (experience, certs…) are one file each because entries are short; projects and posts are one file each because they have long bodies.

## 3. Shared fields
Every entry in every list/folder collection has:

| Field | Type | Rule |
|---|---|---|
| `id` | slug `a-z0-9-` | Unique, never changes (it's the URL for projects/posts) |
| `status` | `draft` · `published` · `archived` | See §5 |
| `order` | number, optional | Lower shows first; ties fall back to date (newest first) |
| `resume` | `{ include: bool, bullets?: string[] }`, optional | §8 |

## 4. Collections

### profile.yaml (single)
| Field | Type | Example |
|---|---|---|
| `name` | string | Atharva Ghuge |
| `headline` | string ≤ 60 | Full-stack + AI engineer |
| `intro` | string ≤ 200 | hero one-liner |
| `bio` | markdown | /about intro |
| `location` | string | Mumbai, India |
| `email` | email | public contact address |
| `links` | `{ github, linkedin, … }` https URLs | |
| `status` | `{ now?, also?, studying?, next? }` short strings | drives the status strip |
| `openTo` | string, optional | e.g. "Summer 2027 internships" |
| `photo` | `{ src, alt }` | hero cutout |

### stickers.yaml
`{ id, style: paper|accent|tag|serif, icon?: chess|crosshair|none, label, detail?, href?, placement: [home|about], order, status }`. Validation: each sticker must have `detail` or `href` (a fact or a link, DESIGN.md §6); max 4 published with `home`.

### projects/*.mdx (frontmatter)
| Field | Type | Rule / use |
|---|---|---|
| `title` | string ≤ 60 | Page `<title>` |
| `summary` | string ≤ 160 | Taped-note hook + meta description |
| `proves` | string ≤ 90 | "What it proves" column in /work |
| `year` | number | /work Year column |
| `dates` | `{ start: YYYY-MM, end?: YYYY-MM }` | end ≥ start; no end = ongoing |
| `role` | string | "Solo · design, backend, contracts" (must be true) |
| `team` | `solo` or number | |
| `stack` | string[] 1–8 | mono stack line |
| `tags` | string[] from a fixed list in config | /work chips |
| `links` | `{ repo?, live?, writeup?, walkthrough? }` https | missing ones are hidden; `walkthrough` = a technical walkthrough (e.g. a README section) |
| `release` | `live` \| `testnet` \| `archived`, optional | release stamp on notes, /work and the case study; must be true |
| `cover` | `{ src, alt }` | `alt` required, ≥ 10 chars |
| `featured` | bool | home notes (max 3 shown) |
| `status`, `order`, `resume` | shared | |
| `updated` | date | shown + sitemap `lastmod` |

**Body (MDX):** optional `## Problem`, `## Context`, `## My contribution`, `## Architecture & decisions`, `## Challenges`, `## Outcome`, `## Learnings`. Any heading may be left out; the page index is built from what exists. Screenshots use an `<Annotated>` component (Phase 8).

### experience.yaml
`{ id, org, orgUrl?, role, kind: internship|part-time|full-time|freelance|leadership|volunteer, start: YYYY-MM, end?: YYYY-MM, location?, mode?: on-site|hybrid|remote, summary, highlights?: string[], stack?: string[], status, order?, resume }`.
Sorted: current roles first (no `end`), then by `start` desc. **Public-description guard:** sidnl.ai entries may only describe what sidnl.ai says publicly (NDA, CONTEXT.md).

### education.yaml
`{ id, institution, degree, start, end?, expected?: YYYY-MM, grade?: { label, value, show: bool }, coursework?: string[], status, resume }`.

### certifications.yaml
`{ id, title, issuer, date: YYYY-MM, url?, status, resume }`.

### achievements.yaml
`{ id, title, event, date: YYYY-MM, result?, evidenceUrl?, status, resume }`. Validation: `result` must be something verifiable (owner confirms in Phase 10).

### skills.yaml
`groups: [{ name, items: string[] }]` in display order. No levels, no percentages (DESIGN.md anti-pattern).

### posts/*.mdx (later)
`{ title ≤ 60, description ≤ 160, date, updated?, tags, status }`.

## 5. Status, visibility, archiving
| Status | Built in production? | Listed? | Own URL? | Sitemap? |
|---|---|---|---|---|
| `draft` | **No** (dev server only) | No | No | No |
| `published` | Yes | Yes | Yes | Yes |
| `archived` | Yes | Only in /work "Archived" section | **Yes, kept** (old links still work) | Yes, low priority |

- **Feature a project:** `featured: true`. Home shows the first 3 featured by `order`.
- **Reorder anything:** change `order`.
- **Archive:** `status: archived` (+ `featured: false`). Never delete a published project: its URL stays alive.
- **Remove for real:** delete the file and add a redirect in `public/_redirects` (Phase 11 sets the file up).

## 6. Public vs private (leak prevention)
The repo is public, so **anything committed is public, including drafts and Git history.**
| Kind | Where it goes |
|---|---|
| Public facts (projects, roles, certs) | `src/content/` |
| Unfinished but harmless (a draft case study) | `src/content/` with `status: draft` |
| Private (phone number, NDA details, salary/stipend, offer letters, personal IDs) | **Never in the repo.** Keep it in your own files outside the project. |

Enforcement:
1. Schemas are **strict**: an unknown field fails the build (no "notes" field that leaks).
2. A CI content check fails on phone-number-looking strings and on the words `stipend`, `salary`, `confidential` inside `src/content/`.
3. Drafts are excluded from pages, `sitemap.xml`, search index, RSS and OG images because every list goes through one `published()` helper (unit-tested).
4. `.gitignore` includes `private/` for any local scratch notes.

## 7. Validation rules (build fails if broken)
- Required fields present; types correct; unknown fields rejected.
- `id` unique per collection and URL-safe.
- Dates: `YYYY-MM`; `end ≥ start`; `expected` only on education.
- URLs: `https://` only.
- Images: file exists; `alt` present.
- Lengths: title ≤ 60, summary/description ≤ 160, `proves` ≤ 90, resume bullets ≤ 200 chars and ≤ 4 per entry.
- `archived` entries can't be `featured`.
- No `TODO`, `TBD` or `lorem` in `published` entries.
**Warnings (build passes, CI prints):** more than 3 featured; more than 4 home stickers; project without a case-study body.

## 8. Resume strategy
**One source of truth: the same content files.** Each entry's `resume.include` and optional `resume.bullets` (resume-specific wording, shorter than the site) decide what the resume shows. `resume.yaml` sets the section order and the headline for each variant:
```yaml
variants:
  - id: default
    headline: Full-stack + AI engineer
    sections: [experience, projects, education, skills, certifications, achievements]
```
- `/resume` renders it as a single-column, print-styled HTML page (ATS-readable: real text, standard headings, no columns or icons).
- `resume.pdf` is generated **at build time** by Playwright printing `/resume` to PDF (Playwright is already a dev tool: no new service, ₹0). The PDF is committed to `public/` only by CI, so the site and PDF can't drift.
- Phone number: **not** on the public PDF. If a recruiter needs it, you send a private copy.
- More variants (e.g. `ai-focused`) later = one more block in `resume.yaml`; URL `/resume/ai-focused` only if you want it public.

## 9. Everyday workflow
| Task | Steps |
|---|---|
| Add a project | Copy `docs/project-template.mdx` → `src/content/projects/<id>.mdx` (or use `/admin`), fill frontmatter, set `status: draft`, write body, run `npm run dev` to preview, set `published`, push |
| Update featured work | Toggle `featured`, adjust `order`, push |
| Add a job | Add an entry to `experience.yaml`; end the old one with `end:` if it finished |
| Change headline | `profile.yaml → headline` (hero, meta tags and resume update together) |
| Add a cert / achievement | One entry in its YAML |
| Archive a project | `status: archived`, `featured: false` |
| Reorder sections on a page | Page section order is set in `src/config.ts` (the one non-content file you may edit) |
| New collection (e.g. talks) | Add schema in `src/content.config.ts`, a folder/YAML, a page using the spec-table pattern, optional nav entry in `src/config.ts` |

Every push: CI validates → builds → tests → preview link on a pull request → merge to publish.

## 10. Browser editing (later, near completion)
Must keep the site static and Git-based. Candidates to evaluate then: **Sveltia CMS** (MIT, Decap-compatible, edits these same files through GitHub; needs a tiny free OAuth helper, e.g. a Cloudflare Worker) and **Keystatic** (MIT, Astro integration; its GitHub mode needs a server route, so less ideal). Decision deferred; no schema changes needed either way.

## 11. Decisions (owner, 2026-12-12)
1. **Grade:** CGPA 9.5/10 (owner-confirmed, matches the resume). Shown only where a reader expects it: the Education row on /about and /resume (`grade.show: true`). Never in the hero, status strip or stickers.
2. **Phone number:** never on the public site, `/resume` HTML or the public PDF. A recruiter copy with the phone number is exported from Canva to `private/` (git-ignored) and sent by hand.
