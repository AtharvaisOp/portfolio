// Rotating "currently" line under the hero name: each phrase blurs out word by word, the next blurs in (same
// effect as the site's text reveal, blur.ts). Screen readers get the static headline (sr-only) instead.
import { splitWords } from './blur';
const HOLD = 2800, OUT = 650;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initRotate(el = document.querySelector<HTMLElement>('[data-rotate]')) {
  const list: string[] = el ? JSON.parse(el.dataset.rotate ?? '[]') : [];
  if (!el || list.length < 2) return;
  splitWords(el, list[0]);
  el.classList.add('is-in'); // same frame as the split: no transition on first paint
  (async () => {
    for (let i = 1; ; i = (i + 1) % list.length) {
      await wait(HOLD);
      el.classList.remove('is-in');
      await wait(OUT);
      splitWords(el, list[i]);
      void el.offsetWidth; // commit the blurred start state before focusing in
      el.classList.add('is-in');
    }
  })();
}
