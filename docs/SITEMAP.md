# SITEMAP — Phase 4 information architecture

Status: **approved 2026-12-12** (nav, no contact form, HTML+PDF resume all confirmed). Wireframes: canvas page "Phase 4 · Wireframes" (https://claude.ai/artifact/V2eUGb4hctsmsHzpeEz5Ud). Visual rules: `DESIGN.md`.

## 1. Architecture: hybrid
A **home page that answers every recruiter question in one scroll**, plus **separate pages for depth** (project case studies, full about/CV, resume). Not a single-page site (case studies need their own URLs for sharing and SEO); not a deep multi-page site (recruiters shouldn't hunt).

## 2. Sitemap

```
/                     Home — who, what, best work, experience, contact
/work                 Full project archive (spec table)
/work/[slug]          Project case study (one per project)
/about                Long-form: story, experience, education, skills, certs, achievements, off-duty
/resume               Web resume (printable) + PDF download
/writing              Hidden until the first post exists
/writing/[slug]       Post
/404                  Custom not-found
```
Generated, not pages: `sitemap.xml`, `robots.txt`, social preview images (Phase 11).

**Navigation (4 items, always visible on desktop):** `Work` · `About` · `Resume ↗` · `Say hi` (accent pill → contact block in the footer). Logo `AG.` → `/`.
**Mobile:** `AG.` · `Say hi` · `Menu` pill → full-screen sheet with the 4 links + socials + email.
**Footer (every page):** contact block (email as text + copy button, GitHub, LinkedIn, resume), copyright + location line (owner removed the "built with" credit, 2026-12-13), last-updated date.

## 3. Home — section order and why

| # | Section | Answers | Content source |
|---|---|---|---|
| 1 | **Hero**: wordmark, blazer cutout, ≤4 fact-stickers, one-line intro, CTAs (See the work ↓ / Resume) | Who is this? | profile |
| 2 | **Status strip** (from B): Now · Also · Studying | What does he do right now? | profile + experience (current) |
| 3 | **Selected work**: 3 taped notes + "all projects →" | Can he build things? | projects where `featured` |
| 4 | **Experience**: compact list, current first | Has he worked anywhere? | experience |
| 5 | **About, short**: 2–3 sentences + skills as grouped plain lists + "more about me →" | What's he like / what's his stack? | profile + skills |
| 6 | **Footer contact** | How do I reach him? | profile.links |

Recruiter check: name + role (1), job + school (2), best work (3), experience (4), resume (hero CTA + nav), contact (nav + footer) — all reachable without leaving the page.

## 4. Other pages

**/work** — intro line, then the spec table: `#` · Project · What it proves · Stack · Year · ↗. Featured first, then by date. Optional tag chips (anchor links, no JS needed). Archived projects in a collapsed `<details>` at the bottom.

**/work/[slug]** — case study template (sections may be omitted when empty):
title + one-liner · meta annotations (role, dates, team size, stack, links: repo/live) · cover screenshot · Problem · Context · My contribution · Architecture & decisions · Challenges · Outcome · Learnings · more screenshots with annotations · prev/next project.

**/about** — longer intro (the serif-sticker page) · Experience (full) · Education (SAKEC, CGPA) · Skills (grouped) · Certifications · Achievements (e.g. IDE Bootcamp 2nd runner-up, SIH participant) · Off-duty (chess, Valorant — sticker-style, the only fun-heavy block) · contact.

**/resume** — the same resume content as HTML (ATS-readable, print-styled) + "Download PDF". Source of truth decided in Phase 6.

**/404** — "this page rage-quit" + links home/work.

## 5. Section inventory (what components each page needs)

| Component | Home | /work | /work/[slug] | /about | /resume |
|---|---|---|---|---|---|
| Pill nav / mobile menu | ✓ | ✓ | ✓ | ✓ | ✓ |
| Hero (wordmark + cutout + stickers) | ✓ | | | | |
| Page header (d1 title + lead) | | ✓ | ✓ | ✓ | ✓ |
| Status strip | ✓ | | | | |
| Taped note | ✓ | | | | |
| Spec table | | ✓ | | | |
| Annotation | | | ✓ | | |
| Experience list | ✓ (compact) | | | ✓ (full) | ✓ |
| Skill groups | ✓ | | | ✓ | ✓ |
| Fact/tag stickers | ✓ | | | ✓ (off-duty) | |
| Prev/next | | | ✓ | | |
| Footer contact | ✓ | ✓ | ✓ | ✓ | ✓ |

## 6. Scaling rules (3 projects today, 30 later)

| Situation | Behaviour |
|---|---|
| 0 featured projects | Selected work section hidden; "See the work" CTA points to /work |
| 1–2 featured | Notes render 1–2 wide, no empty slots |
| >3 marked featured | First 3 by `order`; the rest stay in /work |
| 30 projects | /work table scales; tags help; archived ones collapsed |
| Long project name | Display text wraps; table cell wraps (no truncation) |
| Case study with only a summary | Empty sections omitted; page still valid |
| Two concurrent roles (now: intern + webmaster) | Status strip shows "Now" + "Also"; experience list sorted by start date, current first |
| No current role (between jobs) | "Now" cell shows studying or "open to roles" from profile |
| Graduated | Studying cell → "Graduated · SAKEC 2028"; no layout change |
| New collection (e.g. talks, open source) | New route + optional nav item via config; uses page header + spec table pattern |
| /writing empty | Route and nav link not generated |
| Headline changes | One field in profile content; hero intro, meta and resume update together |

## 7. Decisions to confirm
1. Nav: `Work · About · Resume ↗ · Say hi` — Experience lives on Home and /about, not in the nav.
2. No contact form (email + links only) — matches the privacy rule in the brief.
3. /resume as an HTML page **and** PDF.
