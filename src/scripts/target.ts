// Target cursor (after React Bits "TargetCursor", vanilla, trimmed): inside [data-cursor-scope] the system cursor
// becomes four accent brackets that spin while roaming and spring onto the nearest .cursor-target, with its
// data-cursor-label above in mono. Mouse + fine pointer only; off under reduced motion; never on touch or keyboard
// (keyboard users keep the normal focus ring). Outside a scope nothing changes.
type Spring = { x: number; v: number };
const spring = (s: Spring, goal: number, k: number, c: number, dt: number) => {
  for (let i = 0, h = dt / 2; i < 2; i++) { s.v += (k * (goal - s.x) - c * s.v) * h; s.x += s.v * h; }
};
export const QUARTER = Math.PI / 2;
// brackets lock at the nearest quarter turn so the spin never unwinds a full circle
export const nearestQuarter = (angle: number) => Math.round(angle / QUARTER);

const SIZE = 36, PAD = 8, SNAP = 0.2, SPIN = 2.4;

let started = false;
export function initTarget() {
  if (started) return;
  started = true;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!document.querySelector('[data-cursor-scope]')) return;

  const root = document.createElement('div');
  root.className = 'tcur';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<i></i><i></i><i></i><i></i><b></b><span></span>';
  document.body.append(root);
  const corners = [...root.querySelectorAll('i')] as HTMLElement[];
  const dot = root.querySelector('b')!, label = root.querySelector('span')!;

  const ptr = { x: 0, y: 0, inside: false, seen: false, pressed: false };
  const cx: Spring = { x: 0, v: 0 }, cy: Spring = { x: 0, v: 0 }, hw: Spring = { x: 0, v: 0 }, hh: Spring = { x: 0, v: 0 };
  const turn: Spring = { x: 0, v: 0 }, lock: Spring = { x: 0, v: 0 }, press: Spring = { x: 0, v: 0 }, shown: Spring = { x: 0, v: 0 };
  let target: Element | null = null, quarter = 0, spin = 0, raf = 0, last = 0;
  const w0 = 4.6 / SNAP, K = w0 * w0, C = 2 * 0.62 * w0;

  const lockOn = (next: Element | null) => {
    if (next === target) return;
    target = next;
    if (target) { quarter = nearestQuarter(turn.x); spin = 0; label.textContent = target.getAttribute('data-cursor-label') ?? ''; }
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (target && !target.isConnected) lockOn(null);
    const rect = target?.getBoundingClientRect();
    const locked = !!rect && ptr.inside;
    spring(shown, ptr.inside ? 1 : 0, 260, 32, dt);
    spring(lock, locked ? 1 : 0, K, 2 * w0, dt);
    spring(press, ptr.pressed ? 1 : 0, 900, 40, dt);

    let gx = ptr.x, gy = ptr.y, gw = SIZE / 2, gh = SIZE / 2;
    if (rect && locked) {
      const mx = rect.left + rect.width / 2, my = rect.top + rect.height / 2;
      gx = mx + (ptr.x - mx) * 0.06; gy = my + (ptr.y - my) * 0.06;
      const odd = Math.abs(quarter) % 2 === 1, w = rect.width / 2 + PAD, h = rect.height / 2 + PAD;
      gw = odd ? h : w; gh = odd ? w : h;
    }
    if (!ptr.seen) { cx.x = gx; cy.x = gy; hw.x = gw; hh.x = gh; ptr.seen = ptr.inside; }
    const fk = locked ? K : 2200, fc = locked ? C : 2 * Math.sqrt(2200);
    spring(cx, gx, fk, fc, dt); spring(cy, gy, fk, fc, dt); spring(hw, gw, K, C, dt); spring(hh, gh, K, C, dt);
    if (locked) spring(turn, quarter * QUARTER, K, C, dt);
    else { spin += ((Math.PI * 2) / SPIN - spin) * (1 - Math.exp(-dt * 3)); turn.v = spin; turn.x += spin * dt; }

    const sq = 1 - press.x * 0.14, cos = Math.cos(turn.x), sin = Math.sin(turn.x), deg = (turn.x * 180) / Math.PI;
    const w = Math.max(0, hw.x) * sq, h = Math.max(0, hh.x) * sq;
    let right = -Infinity, top = Infinity;
    [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(([lx, ly], i) => {
      const x = cx.x + lx * cos - ly * sin, y = cy.x + lx * sin + ly * cos;
      right = Math.max(right, x); top = Math.min(top, y);
      corners[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(i * 90 + deg).toFixed(1)}deg)`;
    });
    dot.style.transform = `translate3d(${ptr.x}px,${ptr.y}px,0) translate(-50%,-50%) scale(${(1 - press.x * 0.35).toFixed(3)})`;
    const l = label.textContent ? Math.max(0, Math.min(1, lock.x)) : 0;
    label.style.transform = `translate3d(${right.toFixed(1)}px,${(top - 8).toFixed(1)}px,0) translate(-100%,-100%) translateY(${((1 - l) * 4).toFixed(1)}px)`;
    label.style.opacity = l.toFixed(3);
    root.style.opacity = Math.max(0, Math.min(1, shown.x)).toFixed(3);

    const resting = !ptr.inside && shown.x < 0.002 && Math.abs(lock.x) < 0.002;
    if (!resting) raf = requestAnimationFrame(frame); else { last = 0; ptr.seen = false; }
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const scoped = (el: EventTarget | null) => (el instanceof Element ? el.closest('[data-cursor-scope]') : null);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptr.x = e.clientX; ptr.y = e.clientY;
    const inside = !!scoped(e.target);
    if (inside !== ptr.inside) { ptr.inside = inside; document.documentElement.toggleAttribute('data-tcur', inside); }
    lockOn(inside && e.target instanceof Element ? e.target.closest('.cursor-target') : null);
    wake();
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { ptr.pressed = true; wake(); } }, { passive: true });
  addEventListener('pointerup', () => { ptr.pressed = false; wake(); }, { passive: true });
  addEventListener('scroll', () => {
    if (!ptr.inside) return;
    const el = document.elementFromPoint(ptr.x, ptr.y);
    if (!scoped(el)) { ptr.inside = false; document.documentElement.removeAttribute('data-tcur'); }
    lockOn(ptr.inside ? el?.closest('.cursor-target') ?? null : null);
    wake();
  }, { passive: true });
  const leave = () => { ptr.inside = false; ptr.pressed = false; lockOn(null); document.documentElement.removeAttribute('data-tcur'); wake(); };
  document.documentElement.addEventListener('pointerleave', leave);
  addEventListener('blur', leave);
}
