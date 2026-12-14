import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync } from 'node:fs';

const pages = ['/', '/work', '/work/chitrapramaan', '/work/kagaz', '/work/votesphere', '/work/lunarsurface', '/work/sakec-acm-website', '/work/nlp-knowledge-repository', '/about', '/resume', '/404'];

for (const path of pages) {
  test(`${path}: loads, one h1, no a11y violations, no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    // audit the settled text, not blur-in mid-reveal (unrevealed text below the fold sits at opacity 0)
    await page.addStyleTag({ content: '.bw,.bb{filter:none!important;opacity:1!important;translate:none!important;transition:none!important}' });
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('no horizontal scroll at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of pages) {
    await page.goto(path);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw, path).toBeLessThanOrEqual(cw); // fails name the page
  }
});

test('drafts are not built or linked', async ({ page }) => {
  await page.goto('/work');
  await expect(page.getByRole('link', { name: 'Insightz' })).toHaveCount(0);
  const res = await page.request.get('/work/insightz');
  expect(res.status()).toBe(404);
});

test('resume PDF is built', async ({ page }) => {
  const res = await page.request.get('/resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

// The number itself lives only in git-ignored private/phone.txt (digits only), never in the repo.
const phoneFile = 'private/phone.txt';
test('no phone number anywhere public', async ({ page }) => {
  test.skip(!existsSync(phoneFile), `${phoneFile} not present`);
  const digits = readFileSync(phoneFile, 'utf8').replace(/\D/g, '');
  for (const path of ['/', '/about', '/resume']) {
    await page.goto(path);
    expect((await page.content()).replace(/\D/g, ''), path).not.toContain(digits);
  }
});

test('stickers move with arrow keys and tidy up resets them', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // measure without the entrance animation
  await page.goto('/');
  const sticker = page.locator('[data-drag]').first();
  const before = await sticker.boundingBox();
  await sticker.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  const after = await sticker.boundingBox();
  expect(Math.round(after!.x - before!.x)).toBe(16);
  await page.getByRole('button', { name: 'tidy up' }).click();
  expect(Math.round((await sticker.boundingBox())!.x)).toBe(Math.round(before!.x));
});

test('mobile menu opens, Esc closes, focus returns', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Menu' });
  await open.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(open).toBeFocused();
});

test('nav bar hides on scroll down and returns on scroll up', async ({ page }) => {
  await page.goto('/work/chitrapramaan');
  const bar = page.locator('[data-bar]');
  await page.mouse.wheel(0, 1200);
  await expect(bar).toHaveAttribute('data-hidden', '');
  await page.mouse.wheel(0, -300);
  await expect(bar).not.toHaveAttribute('data-hidden', '');
});

test('header never covers the name when the page rests a little below the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => scrollTo({ top: 40, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(40);
  await expect.poll(async () => {
    const bar = (await page.locator('[data-bar]').boundingBox())!;
    const name = (await page.locator('#hero-title .w1').boundingBox())!;
    return bar.y + bar.height <= name.y + 1;
  }).toBe(true);
});

test('contact is one selection away from Selected work', async ({ page }) => {
  await page.goto('/');
  const link = page.locator('#work').getByRole('link', { name: 'Say hi ↓' });
  await expect(link).toHaveAttribute('href', '#contact');
});

test('work topics are plain text, not buttons', async ({ page }) => {
  await page.goto('/work');
  await expect(page.getByText('Topics covered:')).toBeVisible();
  await expect(page.locator('ul[aria-label="Topics"]')).toHaveCount(0);
});

test('CMS admin page is served, pinned and kept out of search', async ({ page }) => {
  const html = await (await page.request.get('/admin/index.html')).text();
  expect(html).toContain('rel="cms-config-url"');
  expect(html).toMatch(/@sveltia\/cms@\d+\.\d+\.\d+\/dist\/sveltia-cms\.js" integrity="sha384-/);
  expect((await page.request.get('/admin/config.yml')).status()).toBe(200);
  expect(await (await page.request.get('/robots.txt')).text()).toContain('Disallow: /admin');
});

test('boot screen plays on arrival, skipped in-site, never blocks clicks, fades out under reduced motion', async ({ page }) => {
  await page.goto('/');
  const boot = page.locator('[data-boot]');
  await expect(boot).toHaveCount(1);
  await expect(boot).toHaveCSS('pointer-events', 'none');
  await expect(boot).toBeHidden({ timeout: 4000 });
  await page.getByRole('link', { name: 'About' }).first().click();
  await page.getByRole('link', { name: 'AG.' }).first().click(); // in-site trip home skips the boot
  await expect(page.locator('[data-boot]')).toHaveCount(0);
  const fresh = await page.context().browser()!.newPage({ reducedMotion: 'reduce' });
  await fresh.goto(page.url());
  await expect(fresh.locator('[data-boot]')).toBeVisible();
  await expect(fresh.locator('[data-boot]')).toBeHidden({ timeout: 4000 });
  await fresh.close();
});

test('hero photo is a halftone on a canvas, original image kept for a11y', async ({ page }) => {
  await page.goto('/');
  const veil = page.locator('[data-veil]');
  await expect(veil.locator('canvas')).toHaveCount(1);
  await expect(veil).toHaveClass(/is-veiled/);
  await expect(veil.locator('img')).toHaveAttribute('alt', /.+/);
});

test('hero stickers bob and drift away on scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const spot = page.locator('.spot').first();
  const anims = await spot.evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));
  expect(anims).toContain('bob');
  const supportsScroll = await page.evaluate(() => CSS.supports('animation-timeline', 'scroll()'));
  test.skip(!supportsScroll, 'scroll-driven animations unsupported');
  const before = await spot.boundingBox();
  await page.mouse.wheel(0, 400);
  await expect.poll(async () => (await spot.boundingBox())!.y - before!.y).toBeLessThan(-400 - 40);
});

test('hero name reads as one heading and swells under the pointer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Atharva Ghuge');
  const first = page.locator('.w1 .ch').first();
  const box = (await first.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => first.evaluate((el) => el.style.fontVariationSettings)).toMatch(/wght\W+[3-6]\d\d/);
});

test('about shows the stack as one gentle logo rail', async ({ page }) => {
  await page.goto('/about');
  const loops = page.locator('.loop');
  await expect(loops).toHaveCount(1);
  await expect(loops.first().locator('svg').first()).toBeVisible();
  await expect(loops.first().locator('[data-loop-toggle]')).toHaveCount(0); // owner removed the toggle
});

test('project rows get the target cursor for mouse users, even with reduced motion', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'touch devices keep the normal cursor by design');
  await page.emulateMedia({ reducedMotion: 'reduce' }); // Windows "animation effects off" must not hide it
  await page.goto('/work');
  const row = page.locator('tr.cursor-target').first();
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await expect(page.locator('html')).toHaveAttribute('data-tcur', '');
  await expect.poll(() => page.locator('.tcur span').evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.5);
  await page.mouse.move(5, 5);
  await expect(page.locator('html')).not.toHaveAttribute('data-tcur', '');
});

test('hero line rotates through true, CMS-backed phrases', async ({ page }) => {
  await page.goto('/');
  const rot = page.locator('[data-rotate]');
  const first = await rot.textContent();
  await expect.poll(() => rot.textContent(), { timeout: 8000 }).not.toBe(first);
});

test('text blurs into focus as it scrolls into view', async ({ page }) => {
  await page.goto('/about');
  const h = page.locator('main h1').first();
  await expect(h).toHaveClass(/is-in/);
  await expect(h.locator('.bw').first()).toHaveCSS('opacity', '1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('About');
});

test('resume loads in one go, no blur-in', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('main .bw, main .bb')).toHaveCount(0);
});

test('case study demo clip plays in view and screenshots render', async ({ page }) => {
  await page.goto('/work/chitrapramaan');
  const v = page.locator('video[data-demo]');
  await v.scrollIntoViewIfNeeded();
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => !el.paused && el.currentTime > 0), { timeout: 8000 }).toBe(true);
  await expect(page.locator('.shots img')).toHaveCount(3);
});

test('outside links open in a new tab, inside links stay put', async ({ page }) => {
  await page.goto('/');
  const gh = page.locator('footer .links a[href*="github.com"]');
  await expect(gh).toHaveAttribute('target', '_blank');
  await expect(gh).toHaveAttribute('rel', 'noopener');
  await expect(page.locator('footer a[href="/resume"]')).not.toHaveAttribute('target', /./);
  await expect(page.locator('footer a[href^="mailto:"]')).not.toHaveAttribute('target', /./);
});

test('ChitraPramaan shows testnet status and the pipeline walkthrough', async ({ page }) => {
  await page.goto('/work/chitrapramaan');
  await expect(page.locator('.meta')).toContainText('Public testnet demo, not production');
  await expect(page.getByRole('link', { name: /Pipeline walkthrough/ })).toHaveAttribute('href', /#pipeline-walkthrough$/);
  await expect(page.locator('.head .stamp')).toHaveText('Testnet');
});

test('release stamp shows on the work archive', async ({ page }) => {
  await page.goto('/work');
  await expect(page.locator('.spec .stamp', { hasText: 'Testnet' })).toBeVisible();
});

test('project title shares its transition name with the case-study heading', async ({ page }) => {
  await page.goto('/work');
  const name = await page.locator('.spec a[href="/work/chitrapramaan"]').evaluate((el) => getComputedStyle(el).viewTransitionName);
  expect(name).toBe('pt-chitrapramaan');
  await page.goto('/work/chitrapramaan');
  await expect(page.locator('h1')).toHaveCSS('view-transition-name', 'pt-chitrapramaan');
});

test('case studies have a decorative reading-progress line', async ({ page }) => {
  await page.goto('/work/chitrapramaan');
  await expect(page.locator('.progress')).toHaveAttribute('aria-hidden', 'true');
});

test('experience rows show a calendar leaf and keep the date range as text', async ({ page }) => {
  await page.goto('/about');
  const row = page.locator('#experience li').first();
  await expect(row.locator('.leaf')).toHaveAttribute('aria-hidden', 'true');
  await expect(row.locator('.when .label')).toContainText(/\d{4}/);
});

test('work archive rows carry bracketed outside links', async ({ page }) => {
  await page.goto('/work');
  const row = page.locator('.spec tr', { has: page.locator('a[href="/work/kagaz"]') });
  await expect(row.locator('.links a', { hasText: '[repo]' })).toHaveAttribute('href', /github\.com/);
  await expect(row.locator('.links a', { hasText: '[live]' })).toHaveCount(1);
});

test('resume download sits on a receipt card with its print date', async ({ page }) => {
  await page.goto('/resume');
  const r = page.locator('.receipt');
  await expect(r.getByRole('link', { name: /Download PDF/ })).toHaveAttribute('href', '/resume.pdf');
  await expect(r.locator('time')).toContainText(/\d{4}/);
});

test('footer colophon links the source and a new-issue form', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer .colophon a', { hasText: 'File a bug' })).toHaveAttribute('href', 'https://github.com/AtharvaisOp/portfolio/issues/new');
});

test('404 offers numbered errata links back into the site', async ({ page }) => {
  await page.goto('/404');
  await expect(page.locator('.slip ol a')).toHaveCount(4);
  await expect(page.locator('.slip ol a').first()).toHaveAttribute('href', '/');
});

test('case-study shots are numbered as figures', async ({ page }) => {
  await page.goto('/work/chitrapramaan');
  await expect(page.locator('.shots figcaption .fig').first()).toHaveText('Fig. 01');
});

test('footer shows the local time in IST', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer [data-clock-time]')).toHaveText(/^\d{2}:\d{2}$/);
});

test('about stickers peel a corner on hover', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'touch devices have no hover, so no peel by design');
  await page.goto('/about');
  const sticker = page.locator('.stickers :is(.sticker--paper, .sticker--accent)').first();
  await sticker.hover();
  await expect.poll(() => sticker.evaluate((el) => getComputedStyle(el, '::after').transform)).not.toBe('matrix(0, 0, 0, 0, 0, 0)');
});

test('the last three lines: availability, photo caption and edition', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.getByLabel('Status')).toContainText('Open to internships · from Apr 2027');
  await expect(page.locator('footer .colophon')).toContainText('Edition I, winter 2026');
  if (isMobile) {
    await expect(page.locator('.hero .cap')).toBeHidden(); // stickers need the room on phones
  } else {
    await expect(page.locator('.hero .cap')).toHaveText('caught mid-laugh · Mumbai');
    await expect(page.locator('header .edition')).toHaveText("Ed. I · Winter '26");
  }
});
