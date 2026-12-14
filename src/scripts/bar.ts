// Header comes back as soon as the reader scrolls up, so nav and "Say hi" are one flick away mid-page.
// Near the top it scrolls away with the page like a plain header, so it never sits over the hero's first line
// (a page resting a few px down, common on phones, used to hide the top of the name). Pinned again on scroll up.
// Never hidden while it holds keyboard focus. Reduced motion: base.css zeroes the transition.
export const shouldHide = (y: number, lastY: number, barH: number, hasFocus: boolean) =>
  !hasFocus && y > barH && y - lastY > 4;

/** How far the unpinned header has scrolled off with the page: follows the page until it is fully out of view. */
export const rideOffset = (y: number, barH: number) => Math.min(Math.max(y, 0), barH);

export function initBar(bar = document.querySelector<HTMLElement>('[data-bar]')) {
  if (!bar) return;
  let lastY = scrollY, ticking = false, pinned = false;
  // `translate` (not transform) so it moves without the hide/show transition; cleared at 0 so nothing is offset.
  const ride = (y: number) => {
    const off = pinned ? 0 : rideOffset(y, bar.offsetHeight);
    bar.style.translate = off ? `0 ${-off}px` : '';
  };
  const update = () => {
    ticking = false;
    const y = scrollY, d = y - lastY;
    if (y <= 0) pinned = false;
    ride(y);
    if (Math.abs(d) < 4) return;
    bar.toggleAttribute('data-scrolled', y > 0);
    if (shouldHide(y, lastY, bar.offsetHeight, !!bar.querySelector(':focus-visible'))) {
      bar.setAttribute('data-hidden', '');
      pinned = false;
      ride(y);
    } else if (d < 0 && y > bar.offsetHeight) {
      pinned = true; // scrolled up mid-page: bring it back over the content
      bar.removeAttribute('data-hidden');
      ride(y);
    }
    lastY = y;
  };
  ride(scrollY); // a page restored part-way down starts with the header already out of the way
  bar.toggleAttribute('data-scrolled', scrollY > 0);
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  bar.addEventListener('focusin', () => {
    if (!bar.querySelector(':focus-visible')) return;
    pinned = true;
    bar.removeAttribute('data-hidden');
    ride(scrollY);
  });
}
