/** Clearance for the fixed HUD when an anchor lands. */
export const HUD_OFFSET = 72;

let lenis = null;

/** ScrollDirector registers its Lenis here (or null), so anything can scroll the page the same way. */
export function setLenis(instance) {
  lenis = instance;
}

/**
 * Scrolls to an in-page anchor the way clicking it would: through Lenis when it
 * is running, clear of the HUD. Returns false for anything that is not a plain
 * `#id` on this page.
 */
export function scrollToHash(hash) {
  if (!/^#[\w-]+$/.test(hash ?? "")) return false;
  const target = hash === "#top" ? 0 : document.querySelector(hash);
  if (target == null) return false;
  // A number, not the element: Lenis would add the element's scroll-margin-top on top of the offset.
  const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY - HUD_OFFSET;
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top });
  return true;
}
