import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Rules: docs/CONTENT_SCHEMA.md. Objects are strict so stray (possibly private) fields fail the build.
const status = z.enum(['draft', 'published', 'archived']);
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'use YYYY-MM');
const monthOrYear = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'use YYYY-MM or YYYY');
const url = z.url({ protocol: /^https$/ });
const resume = z.object({ include: z.boolean(), bullets: z.array(z.string().max(200)).max(4).optional() }).strict().optional();
const noPlaceholder = (s: string) => !/\b(TODO|TBD|lorem)\b/i.test(s);
const base = { id: z.string().regex(/^[a-z0-9-]+$/).optional(), status, order: z.number().optional(), resume };

const profile = defineCollection({
  loader: file('src/content/profile.yaml'),
  schema: z.object({
    id: z.string().optional(),
    name: z.string(),
    headline: z.string().max(60),
    intro: z.string().max(200),
    bio: z.string(),
    location: z.string(),
    email: z.email(),
    links: z.object({ github: url, linkedin: url }).strict(),
    status: z.object({ now: z.string(), also: z.string().optional(), studying: z.string().optional(), next: z.string().optional() }).strict(),
    photo: z.object({ alt: z.string().min(10) }).strict(),
    languages: z.array(z.string()),
    contact: z.object({ now: z.string(), askAbout: z.array(z.object({ label: z.string(), href: z.string() }).strict()).max(4) }).strict(),
  }).strict(),
});

const stickers = defineCollection({
  loader: file('src/content/stickers.yaml'),
  schema: z.object({
    id: z.string().optional(),
    style: z.enum(['paper', 'accent', 'tag', 'serif']),
    icon: z.enum(['chess', 'crosshair', 'code', 'none']).default('none'),
    label: z.string(),
    detail: z.string().optional(),
    href: url.optional(),
    placement: z.array(z.enum(['home', 'about'])),
    order: z.number(),
    status,
  }).strict().refine((s) => s.detail || s.href, 'a sticker needs a fact (detail) or a link (href)'),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.mdx', base: 'src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string().max(60),
    summary: z.string().max(160),
    proves: z.string().max(90),
    year: z.number().int(),
    dates: z.object({ start: month, end: month.optional() }).strict(),
    role: z.string(),
    team: z.union([z.literal('solo'), z.number().int().positive()]).optional(),
    stack: z.array(z.string()).min(1).max(8),
    tags: z.array(z.enum(['ai', 'web', 'backend', 'security', 'web3', 'tools', 'data', 'mobile'])),
    links: z.object({ repo: url.optional(), live: url.optional(), writeup: url.optional(), walkthrough: url.optional() }).strict().default({}),
    release: z.enum(['live', 'testnet', 'archived']).optional(),
    cover: z.object({ src: image(), alt: z.string().min(10) }).strict().optional(),
    // demo: a short muted loop cut from a screen recording; file lives in public/media so it ships as-is
    demo: z.object({ src: z.string().regex(/^\/media\/[\w-]+\.mp4$/), poster: image(), caption: z.string().min(10) }).strict().optional(),
    shots: z.array(z.object({ src: image(), alt: z.string().min(10), caption: z.string() }).strict()).max(4).optional(),
    featured: z.boolean().default(false),
    updated: z.coerce.date(),
    ...base,
  }).strict()
    .refine((p) => !p.dates.end || p.dates.end >= p.dates.start, 'dates.end is before dates.start')
    .refine((p) => !(p.status === 'archived' && p.featured), 'archived projects cannot be featured')
    .refine((p) => p.status !== 'published' || [p.title, p.summary, p.proves, p.role].every(noPlaceholder), 'placeholder text in a published project'),
});

const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: z.object({
    org: z.string(), orgUrl: url.optional(), role: z.string(),
    kind: z.enum(['internship', 'part-time', 'full-time', 'freelance', 'leadership', 'volunteer']),
    start: month, end: month.optional(), location: z.string().optional(),
    mode: z.enum(['on-site', 'hybrid', 'remote']).optional(),
    summary: z.string(), highlights: z.array(z.string()).optional(), stack: z.array(z.string()).optional(),
    ...base,
  }).strict(),
});

const education = defineCollection({
  loader: file('src/content/education.yaml'),
  schema: z.object({
    institution: z.string(), degree: z.string(), start: month.optional(), end: month.optional(), expected: month.optional(),
    grade: z.object({ label: z.string(), value: z.string(), show: z.boolean() }).strict().optional(),
    coursework: z.array(z.string()).optional(),
    ...base,
  }).strict(),
});

const certifications = defineCollection({
  loader: file('src/content/certifications.yaml'),
  schema: z.object({ title: z.string(), issuer: z.string(), date: monthOrYear, url: url.optional(), ...base }).strict(),
});

const achievements = defineCollection({
  loader: file('src/content/achievements.yaml'),
  schema: z.object({ title: z.string(), event: z.string(), date: monthOrYear, result: z.string().optional(), evidenceUrl: url.optional(), ...base }).strict(),
});

const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({ id: z.string().optional(), name: z.string(), items: z.array(z.string()).min(1), order: z.number() }).strict(),
});

export const collections = { profile, stickers, projects, experience, education, certifications, achievements, skills };
