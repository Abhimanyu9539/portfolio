import { useEffect, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { sections, site } from "../site.config";
import { useWorld, worldStore } from "../state/worldStore";
import { activeNav, readout, segments } from "./hudModel";

const links = sections.filter((s) => s.nav);
const SEGMENT = {
  current: "bg-signal shadow-[0_0_8px_var(--color-signal)]",
  done: "bg-[var(--act-2)]",
  idle: "bg-line-2",
};

/**
 * The fixed instrument bar: which layer of the forward pass you are in, how far
 * through it you are, and the way to every section. It re-renders only when
 * the layer changes — the scroll position itself never reaches React.
 */
export default function Hud() {
  const layer = useWorld((s) => s.layer);
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const active = activeNav(layer);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b border-line ${
        open ? "bg-void" : "bg-void/80 backdrop-blur-md"
      }`}
    >
      <nav aria-label="Sections" className="flex h-14 items-center gap-4 px-4 sm:px-6 lg:px-10">
        <a href="#top" className="shrink-0 label-mono text-dim transition-colors hover:text-fg">
          {site.name.split(" ")[0].toUpperCase()}
          <span className="text-signal">.MODEL</span>
          <span className="hidden xl:inline"> / {site.role.toUpperCase()}</span>
        </a>

        <div className="hidden flex-1 items-center justify-center gap-4 lg:flex">
          <span aria-hidden="true" className="flex gap-1">
            {segments(layer).map((state, i) => (
              <i key={i} className={`block h-1 w-4 transition-colors duration-300 ${SEGMENT[state]}`} />
            ))}
          </span>
          <span className="label-mono text-dim">{readout(layer)}</span>
        </div>
        <span className="flex-1 text-center label-mono text-dim lg:hidden">{layer}</span>

        <ul className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                aria-current={active === link.id ? "location" : undefined}
                className={`inline-flex items-center gap-1.5 label-mono transition-colors ${
                  active === link.id ? "text-fg" : "text-dim hover:text-fg"
                }`}
              >
                <span aria-hidden="true" className={`size-1 ${active === link.id ? "bg-signal" : "bg-transparent"}`} />
                {link.label}
              </a>
            </li>
          ))}
          {site.resumeUrl && (
            <li>
              <a href={site.resumeUrl} download className="inline-flex items-center gap-1.5 label-mono text-signal">
                <Download size={12} />
                Résumé
              </a>
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={() => worldStore.set({ consoleOpen: true })}
          aria-keyshortcuts="Meta+K Control+K /"
          className="hidden items-center gap-1.5 border border-line-2 px-2.5 py-1 label-mono text-dim transition-colors hover:border-signal hover:text-signal sm:inline-flex"
        >
          Console <kbd className="font-mono text-fg">⌘K</kbd>
        </button>
        <span className="live hidden label-mono text-dim sm:inline-flex">Live</span>

        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="hud-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="text-fg md:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <ul id="hud-menu" className="max-h-[calc(100svh-3.5rem-1px)] overflow-y-auto border-t border-line px-4 pb-5 sm:px-6 md:hidden">
          {sections
            .filter((s) => s.id !== "top")
            .map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-3 text-fg"
                >
                  {s.label}
                  <span className="label-mono text-dim">{s.layer}</span>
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
          <li className="flex gap-5 pt-4 label-mono text-dim">
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-fg">
              LinkedIn
            </a>
            <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-fg">
              GitHub
            </a>
            <a href={`mailto:${site.email}`} className="hover:text-fg">
              Email
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
