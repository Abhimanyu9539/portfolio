import { useEffect, useState } from "react";
import { motion, useScroll } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { useActiveSection } from "../fx/useActiveSection";
import { sections, site } from "../site.config";

/** The header shows the short list; the index rail shows all of them. */
const links = sections.filter((section) => section.nav);
const ids = sections.map((section) => section.id);

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(ids);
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
        <a href="#top" className="font-bold tracking-tight text-mist stretch-wide">
          {site.name}
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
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
          {site.resumeUrl && (
            <li>
              <a
                href={site.resumeUrl}
                download
                className="inline-flex items-center gap-2 rounded-full border border-slate px-4 py-1.5 text-sm text-mist transition-colors hover:border-signal hover:text-signal"
              >
                <Download size={14} />
                Résumé
              </a>
            </li>
          )}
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
          {sections.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={() => setOpen(false)}
                className="block py-3 text-mist"
              >
                {link.label}
              </a>
            </li>
          ))}
          {site.resumeUrl && (
            <li>
              <a href={site.resumeUrl} download className="block py-3 text-signal">
                Download résumé
              </a>
            </li>
          )}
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
