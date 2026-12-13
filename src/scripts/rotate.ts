// Rotating "currently" line under the hero name: types each phrase out like the boot terminal, holds, erases.
// Reduced motion: phrases swap instantly instead of typing. Screen readers get the static headline (sr-only).
const HOLD = 2600, TYPE = 32, ERASE = 18;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function initRotate(el = document.querySelector<HTMLElement>('[data-rotate]')) {
  const list: string[] = el ? JSON.parse(el.dataset.rotate ?? '[]') : [];
  if (!el || list.length < 2) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (async () => {
    for (let i = 0; ; i = (i + 1) % list.length) {
      await wait(HOLD);
      const next = list[(i + 1) % list.length];
      if (calm) { el.textContent = next; continue; }
      for (let t = list[i]; t.length; t = t.slice(0, -1)) { el.textContent = t; await wait(ERASE); }
      for (let n = 1; n <= next.length; n++) { el.textContent = next.slice(0, n); await wait(TYPE); }
    }
  })();
}
