// Regenerates public/og.png (1200x630 share image) from the live hero. Run: npm run og (needs `npm run preview` running).
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto(process.env.OG_URL ?? 'http://localhost:4321/');
await page.addStyleTag({ content: '.nav,.intro{display:none!important}.hero{border:0}.stage{height:630px!important}' });
await page.screenshot({ path: 'public/og.png' });
await browser.close();
