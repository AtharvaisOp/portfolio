// "The desk" (COMPONENTS.md §3): drag stickers with pointer or arrow keys, clamped to the hero; "tidy up" resets.
type Pos = { x: number; y: number };

export function initDesk(root = document.querySelector<HTMLElement>('[data-desk]')) {
  if (!root) return;
  const items = [...root.querySelectorAll<HTMLElement>('[data-drag]')];
  const tidy = root.querySelector<HTMLButtonElement>('[data-tidy]');
  const hint = root.querySelector<HTMLElement>('#desk-hint');
  if (hint) hint.hidden = false;
  const pos = new Map<HTMLElement, Pos>(items.map((el) => [el, { x: 0, y: 0 }]));

  const moveTo = (el: HTMLElement, x: number, y: number) => {
    const p = pos.get(el)!;
    const r = root.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    p.x += clamp(x - p.x, r.left - e.left, r.right - e.right);
    p.y += clamp(y - p.y, r.top - e.top, r.bottom - e.bottom);
    el.style.translate = `${p.x}px ${p.y}px`;
    if (tidy) tidy.hidden = false;
  };
  const settle = (el: HTMLElement) => el.style.setProperty('--tilt-drop', `${(Math.random() * 12 - 6).toFixed(1)}deg`);

  for (const el of items) {
    el.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      const sx = ev.clientX, sy = ev.clientY, start = { ...pos.get(el)! };
      let moved = false;
      el.setPointerCapture(ev.pointerId);
      const onMove = (e: PointerEvent) => {
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 4) return; // below 4px it's a click, not a drag
        if (!moved) { moved = true; el.classList.add('is-lifted'); }
        moveTo(el, start.x + dx, start.y + dy);
      };
      const onUp = () => {
        el.removeEventListener('pointermove', onMove);
        el.classList.remove('is-lifted');
        if (moved) { settle(el); el.dataset.dragged = '1'; }
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp, { once: true });
      el.addEventListener('pointercancel', onUp, { once: true });
    });
    // a drag that ends on a linked sticker must not open the link
    el.addEventListener('click', (e) => { if (el.dataset.dragged) { e.preventDefault(); delete el.dataset.dragged; } });
    el.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 32 : 8;
      const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (!d[e.key]) return;
      e.preventDefault();
      const p = pos.get(el)!;
      moveTo(el, p.x + d[e.key][0], p.y + d[e.key][1]);
    });
  }

  tidy?.addEventListener('click', () => {
    for (const el of items) { pos.set(el, { x: 0, y: 0 }); el.style.translate = ''; el.style.removeProperty('--tilt-drop'); }
    tidy.hidden = true;
  });
}

export const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
