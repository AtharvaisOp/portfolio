// Runs before every deploy: refuse to ship a build whose canonical/OG/sitemap URLs point at localhost.
import { readFileSync } from 'node:fs';
const files = ['dist/index.html', 'dist/sitemap-0.xml', 'dist/robots.txt'];
const bad = files.filter((f) => readFileSync(f, 'utf8').includes('localhost'));
if (bad.length) {
  console.error(`localhost URLs in ${bad.join(', ')}. Rebuild with SITE_URL set, e.g. SITE_URL=https://example.com npm run build`);
  process.exit(1);
}
console.log('dist OK: no localhost URLs');
