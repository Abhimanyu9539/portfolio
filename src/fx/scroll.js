/** Clearance for the fixed HUD when an anchor lands. */
export const HUD_OFFSET = 72;

let lenis = null;

/** ScrollDirector registers its Lenis here (or null), so anything can scroll the page the same way. */
export function setLenis(instance) {
  lenis = instance;
}

/**
 * Scrolls to an in-page anchor the way clicking it would: through Lenis when it
 * is running, clear of the HUD. Like a native jump it records the hash in the
 * history (unless `push` is false, as when Back/Forward brought us here) and
 * moves focus to the target, so the next Tab continues from there. Returns
 * false for anything that is not a plain `#id` on this page.
 */
export function scrollToHash(hash, { push = true } = {}) {
  if (!/^#[\w-]+$/.test(hash ?? "")) return false;
  const element = document.getElementById(hash.slice(1));
  if (element == null && hash !== "#top") return false;
  // Before scrolling: the entry being left keeps the position it was left at,
  // which is where the browser puts Back. An instant (reduced-motion) jump made
  // first would record the destination there instead.
  if (push && hash !== location.hash) history.pushState(null, "", hash);
  // A number, not the element: Lenis would add the element's scroll-margin-top on top of the offset.
  const top = hash === "#top" ? 0 : element.getBoundingClientRect().top + window.scrollY - HUD_OFFSET;
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top });
  if (element) {
    if (element.tabIndex < 0 && !element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
    element.focus({ preventScroll: true });
  }
  return true;
}
