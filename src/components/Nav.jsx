import { useEffect, useState } from "react";
import { motion, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { site } from "../site.config";

const links = [
  { label: "Work", href: "#work", id: "work" },
  { label: "Experience", href: "#experience", id: "experience" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Credentials", href: "#credentials", id: "credentials" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Light the nav entry for whichever section currently owns the viewport.
  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.id))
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
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        open
          ? // Fully opaque: at 95% the headline behind the open panel shows through.
            "border-b border-slate/30 bg-ink"
          : scrolled
            ? "border-b border-slate/25 bg-ink/80 backdrop-blur-xl"
            : "border-b border-transparent"
      }`}
    >
      <nav className="flex items-center justify-between gap-6 px-6 py-4 sm:px-8 lg:px-12">
        <a href="#top" className="font-semibold tracking-tight text-mist">
          {site.name}
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={`relative inline-flex items-center gap-2 text-sm transition-colors ${
                  active === link.id ? "text-mist" : "text-haze hover:text-mist"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-1 rounded-full transition-all duration-300 ${
                    active === link.id ? "scale-100 bg-signal" : "scale-0 bg-transparent"
                  }`}
                />
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="text-mist md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <ul id="mobile-nav" className="border-t border-slate/30 px-6 pb-5 sm:px-8 md:hidden">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-3 text-mist"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="flex gap-5 pt-4 text-sm text-haze">
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-mist">
              LinkedIn
            </a>
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-mist">
              GitHub
            </a>
            <a href={`mailto:${site.email}`} className="hover:text-mist">
              Email
            </a>
          </li>
        </ul>
      )}

      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="h-px origin-left bg-gradient-to-r from-signal to-link"
      />
    </header>
  );
}
