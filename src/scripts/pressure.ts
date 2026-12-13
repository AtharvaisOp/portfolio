// Text pressure on the hero name (after React Bits "TextPressure", vanilla): letters near the pointer go wide and
// light, the rest stay the poster's heavy condensed cut. A click sends a pressure ripple. Archivo variable font
// (wdth 62–125, wght 100–900). Off under reduced motion: the CSS rest state is the whole design.
const REST = { wght: 800, wdth: 62 }, PRESSED = { wght: 300, wdth: 88 };
const RIPPLE_LIFE = 1.3, MAX_RIPPLES = 6;

export const pressureAt = (d: number, reach: number) => Math.min(1, Math.max(0, 1 - d / reach));
export const axesFor = (p: number) =>
  `'wght' ${Math.round(REST.wght + (PRESSED.wght - REST.wght) * p)}, 'wdth' ${Math.round(REST.wdth + (PRESSED.wdth - REST.wdth) * p)}`;
// a ring that expands from the click; returns 0..1 swell at distance d after `age` seconds
export const rippleAt = (d: number, age: number, span: number) => {
  if (age <= 0 || age >= RIPPLE_LIFE) return 0;
  const off = (d - age * span * 1.25) / Math.max(span * 0.14, 32);
  if (off <= -1 || off >= 1) return 0;
  const fade = 1 - age / RIPPLE_LIFE;
  return (1 - off * off) ** 2 * fade * fade * Math.min(1, age / 0.06);
};

export function initPressure(root = document.querySelector<HTMLElement>('[data-press]'), area = root?.closest('section')) {
  if (!root || !area) return; // pointer-driven, so it stays on under reduced motion (owner, 2026-12-13)
  const letters = [...root.querySelectorAll<HTMLElement>('.ch')];
  const applied: string[] = [];
  const cursor = { x: -1e4, y: -1e4 }, mouse = { ...cursor };
  const ripples: { x: number; y: number; start: number }[] = [];
  let raf = 0, last = 0, visible = true;

  const tick = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16;
    last = now;
    const f = 1 - Math.exp(-dt / 90); // smoothing ≈ 0.3 of the original's scale
    mouse.x += (cursor.x - mouse.x) * f;
    mouse.y += (cursor.y - mouse.y) * f;
    while (ripples.length && now - ripples[0].start > RIPPLE_LIFE * 1000) ripples.shift();
    const span = area.clientWidth, reach = Math.max(span * 0.22, 160);
    let changed = false;
    letters.forEach((el, i) => {
      const r = el.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      let p = pressureAt(Math.hypot(mouse.x - cx, mouse.y - cy), reach);
      for (const rp of ripples) p = 1 - (1 - p) * (1 - rippleAt(Math.hypot(rp.x - cx, rp.y - cy), (now - rp.start) / 1000, span));
      const v = axesFor(p);
      if (applied[i] !== v) { el.style.fontVariationSettings = v; applied[i] = v; changed = true; }
    });
    const moving = Math.abs(cursor.x - mouse.x) > 0.3 || Math.abs(cursor.y - mouse.y) > 0.3;
    if (visible && (moving || ripples.length || changed)) raf = requestAnimationFrame(tick); else last = 0;
  };
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

  addEventListener('pointermove', (e) => { cursor.x = e.clientX; cursor.y = e.clientY; wake(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cursor.x = cursor.y = -1e4; wake(); });
  addEventListener('scroll', wake, { passive: true });
  area.addEventListener('pointerdown', (e) => {
    ripples.push({ x: e.clientX, y: e.clientY, start: performance.now() });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
    wake();
  }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(area);
}
