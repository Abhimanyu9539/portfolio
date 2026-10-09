import { experience, projects, skills } from "../content";
import { passages } from "../retrieval/corpus";
import { site } from "../site.config";
import { tokenId, tokenizeName } from "../fx/tokens";

export const BOOT_KEY = "boot-seen";

/**
 * What the boot types. Every count is read from the content, so the boot can
 * never claim more than the page holds; the token ids are decorative hashes.
 */
export function bootScript(content) {
  return {
    init: `init ${content.name.split(" ")[0].toLowerCase()}.model`,
    load: `loading ${content.projects.length} systems · ${content.experience.length} roles · ${content.skills.length} skill clusters · ${content.passages.length} passages indexed`,
    tokens: tokenizeName(content.name).map((text) => ({ text, id: tokenId(text) })),
    ready: "forward pass ready",
  };
}

export const script = bootScript({ projects, experience, skills, passages, name: site.name });

/**
 * Whether this visit gets the boot: never under reduced motion, once per
 * session, and not at all if storage cannot be read (private modes) — a
 * boot that replayed on every page load would be worse than none.
 */
export function shouldBoot(win = globalThis.window) {
  try {
    if (win.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return !win.sessionStorage.getItem(BOOT_KEY);
  } catch {
    return false;
  }
}

export function markBooted(win = globalThis.window) {
  try {
    win.sessionStorage.setItem(BOOT_KEY, "1");
  } catch {
    // Storage blocked: shouldBoot already returns false there.
  }
}
