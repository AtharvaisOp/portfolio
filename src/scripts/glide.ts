// Inertia wheel scrolling (owner, 2026-12-13): notched mouse wheels jump in steps; this eases the page toward the
// wheel's target instead. Mouse wheels only in effect: trackpads already glide, so their tiny deltas pass through
// smoothly. Leaves alone: ctrl/pinch zoom, horizontal wheels, inner scrollable boxes, keyboard and scrollbar.
export const wheelPx = (delta: number, mode: number, page: number) => (mode === 1 ? delta * 40 : mode === 2 ? delta * page : delta);

const scrollsItself = (el: Element | null): boolean => {
  for (; el && el !== document.documentElement && el !== document.body; el = el.parentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight) return true;
  }
  return false;
};

export function initGlide() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let target = 0, cur = 0, raf = 0, last = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const step = (now: number) => {
    const dt = last ? Math.min(now - last, 64) : 16;
    last = now;
    cur += (target - cur) * (1 - Math.exp(-dt / 120));
    const done = Math.abs(target - cur) < 0.5;
    if (done) cur = target;
    scrollTo({ top: cur, behavior: 'instant' });
    raf = done ? 0 : requestAnimationFrame(step);
    if (done) last = 0;
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (scrollsItself(e.target as Element)) return;
    e.preventDefault();
    const d = wheelPx(e.deltaY, e.deltaMode, innerHeight);
    if (!raf) target = cur = scrollY; // resync after keyboard/scrollbar/anchor scrolling
    else if (Math.sign(d) !== Math.sign(target - cur)) target = cur; // reversing turns at once, no overshoot
    target = Math.max(0, Math.min(max(), target + d));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: false });
}
