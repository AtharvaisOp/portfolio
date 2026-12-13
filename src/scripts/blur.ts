// Blur-in text (after React Bits "BlurText", vanilla, blur-from-top): as text scrolls into view its words come into
// focus one by one. Plain short text is split into word spans; text with links/markup or > 40 words blurs in as one
// block. Only runs with JS (no-JS shows plain text). Reduced motion: focus pull in place, no movement.
const SEL = 'main :is(h1,h2,h3,p,li,blockquote):not(.hero *, .boot *, [data-noblur], [data-noblur] *)';
const MAX_WORDS = 40;

export const words = (t: string) => t.trim().split(/\s+/).filter(Boolean);

export function splitWords(el: HTMLElement, text = el.textContent ?? '') {
  el.textContent = '';
  words(text).forEach((w, i) => {
    if (i) el.append(' ');
    const s = document.createElement('span');
    s.className = 'bw';
    s.style.setProperty('--i', String(i));
    s.textContent = w;
    el.append(s);
  });
}

export function initBlur() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { threshold: 0.1 });
  for (const el of document.querySelectorAll<HTMLElement>(SEL)) {
    if (!el.textContent?.trim()) continue;
    if (el.children.length === 0 && words(el.textContent).length <= MAX_WORDS) splitWords(el);
    else el.classList.add('bb');
    el.classList.add('motion-ok');
    io.observe(el);
  }
}
