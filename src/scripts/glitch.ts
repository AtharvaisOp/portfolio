// Letter glitch behind the boot screen (after React Bits "LetterGlitch", trimmed to Canvas 2D): a dim grid of mono
// characters scrambles, single cells flash ink/lime and fade, a few short runs streak along a row, and letters near the
// pointer light up. Only redraws cells that change; stops for good when the boot screen ends. No WebGL needed.
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789';
const BASE = 0.13, SIZE = 14;
export const pick = (s: string, r = Math.random()) => s[Math.min(s.length - 1, (r * s.length) | 0)];

export function initGlitch(boot: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(boot);
  const ink = css.getPropertyValue('--c-ink').trim() || '#EDEAE4', lime = css.getPropertyValue('--c-accent').trim() || '#C6F432';
  const ground = css.getPropertyValue('--c-ground').trim() || '#0B0B0B';
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.scale(dpr, dpr);
  ctx.font = `${SIZE}px ${css.getPropertyValue('--f-mono') || 'monospace'}`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  const cw = Math.ceil(ctx.measureText('M').width + SIZE * 0.6), ch = Math.ceil(SIZE * 1.55);
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch), n = cols * rows;
  const glyph = Array.from({ length: n }, () => pick(CHARS));
  const show = Float32Array.from({ length: n }, () => (Math.random() < 0.9 ? 0.55 + 0.45 * Math.random() : 0));
  const born = Float32Array.from({ length: n }, () => (calm ? 0 : Math.random() ** 1.3 * 0.9));
  const heat = new Float32Array(n), tint = new Uint8Array(n);
  const hot = new Set<number>(), fresh = new Set<number>(Array.from({ length: n }, (_, i) => i));
  const ptr = { x: -1e4, y: -1e4 };
  let t = 0, last = 0, raf = 0;

  const draw = (i: number) => {
    const x = (i % cols) * cw, y = ((i / cols) | 0) * ch;
    ctx.fillStyle = ground; ctx.fillRect(x, y, cw, ch);
    const appear = born[i] <= t ? 1 : 0, h = heat[i];
    const a = Math.min(1, show[i] * BASE * appear + h);
    if (a < 0.01) return;
    ctx.globalAlpha = a; ctx.fillStyle = h > 0.02 ? (tint[i] ? lime : ink) : ink;
    ctx.fillText(glyph[i], x + cw / 2, y + ch / 2);
    ctx.globalAlpha = 1;
  };
  const ignite = (i: number, s: number) => { if (i < 0 || i >= n) return; heat[i] = Math.max(heat[i], s); tint[i] = Math.random() < 0.45 ? 1 : 0; hot.add(i); };

  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now; t += dt;
    if (!boot.isConnected || getComputedStyle(boot).visibility === 'hidden') return; // boot finished: stop for good
    const speed = calm ? 0.3 : 1;
    for (let k = (n * 0.2 * speed * dt) | 0; k > 0; k--) { const i = (Math.random() * n) | 0; glyph[i] = pick(CHARS); fresh.add(i); }
    if (!calm) {
      for (let k = Math.round(n * 0.02 * dt * 60 / 60 * 3); k > 0; k--) {
        const i = (Math.random() * n) | 0;
        if (Math.random() < 0.2) for (let j = 0, len = 2 + ((Math.random() * 7) | 0); j < len && (i + j) % cols; j++) ignite(i + j, 0.5 + 0.4 * Math.random());
        else ignite(i, 0.45 + 0.55 * Math.random());
      }
      const pc = Math.floor(ptr.x / cw), pr = Math.floor(ptr.y / ch);
      for (let r = pr - 4; r <= pr + 4; r++) for (let c = pc - 6; c <= pc + 6; c++) {
        if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
        const d = Math.hypot((c - pc) * cw, (r - pr) * ch) / 140;
        if (d < 1 && Math.random() < (1 - d) * 0.25) { glyph[r * cols + c] = pick(CHARS); ignite(r * cols + c, (1 - d) * 0.5); }
      }
    }
    for (const i of hot) { heat[i] *= Math.exp(-dt * 5); if (heat[i] < 0.01) { heat[i] = 0; hot.delete(i); } if (Math.random() < 0.3) glyph[i] = pick(CHARS); fresh.add(i); }
    if (t < 1) for (let i = 0; i < n; i++) if (born[i] <= t && born[i] > t - dt * 1.5) { fresh.add(i); if (!calm && Math.random() < 0.3) ignite(i, 0.6); }
    for (const i of fresh) draw(i);
    fresh.clear();
    raf = requestAnimationFrame(frame);
  };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
