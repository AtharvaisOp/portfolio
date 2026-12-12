// Prints dist/resume.html to dist/resume.pdf after `astro build`, so the PDF always matches the site (CONTENT_SCHEMA §8).
// Requests are answered straight from dist/ (no server needed).
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.avif': 'image/avif', '.webp': 'image/webp' };
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' });
const page = await browser.newPage();
await page.route('**/*', async (route) => {
  let path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (!extname(path)) path += '.html';
  try { await route.fulfill({ body: await readFile(join('dist', path)), contentType: types[extname(path)] ?? 'application/octet-stream' }); }
  catch { await route.fulfill({ status: 404, body: '' }); }
});
await page.goto('http://site.local/resume');
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: 'dist/resume.pdf', format: 'A4', margin: { top: '12mm', bottom: '12mm', left: '13mm', right: '13mm' }, printBackground: false });
await browser.close();
console.log('resume.pdf written');
