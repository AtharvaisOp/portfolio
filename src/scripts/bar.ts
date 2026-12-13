// Header comes back as soon as the reader scrolls up, so nav and "Say hi" are one flick away mid-page.
// Never hidden while it holds keyboard focus or the menu is open. Reduced motion: base.css zeroes the transition.
export const shouldHide = (y: number, lastY: number, barH: number, hasFocus: boolean) =>
  !hasFocus && y > barH && y - lastY > 4;

export function initBar(bar = document.querySelector<HTMLElement>('[data-bar]')) {
  if (!bar) return;
  let lastY = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY, d = y - lastY;
    if (Math.abs(d) < 4) return;
    bar.toggleAttribute('data-scrolled', y > 0);
    if (shouldHide(y, lastY, bar.offsetHeight, !!bar.querySelector(':focus-visible'))) bar.setAttribute('data-hidden', '');
    else if (d < 0) bar.removeAttribute('data-hidden');
    lastY = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  bar.addEventListener('focusin', () => { if (bar.querySelector(':focus-visible')) bar.removeAttribute('data-hidden'); });
}
