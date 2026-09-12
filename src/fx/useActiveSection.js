import { useEffect, useState } from "react";

/**
 * Which of `ids` currently owns the middle of the viewport.
 *
 * The header and the index rail both need this answer, and two observers with
 * their own margins would eventually disagree with each other on a slow scroll.
 * One hook, one set of margins, one answer.
 *
 * `ids` is joined into a string for the dependency array so a caller passing a
 * fresh array literal on every render does not re-subscribe on every render.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join("|");

  useEffect(() => {
    const sections = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [key]);

  return active;
}
