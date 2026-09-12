import { useActiveSection } from "../fx/useActiveSection";
import { sections } from "../site.config";

const ids = sections.map((section) => section.id);

/**
 * A thin index down the left margin: where you are, and how much is left.
 *
 * The breakpoint is the width at which the margin outside the widest content
 * actually clears an expanded label — not a named Tailwind stop, because the
 * constraint is the constellation's 1180px, not a device class. Below it the
 * header already carries the same information and this would be sitting on
 * top of the content.
 *
 * Labels are always in the DOM for screen readers and keyboard users; they are
 * only visually hidden until the rail is hovered or focused within.
 */
export default function SectionIndex() {
  const active = useActiveSection(ids);

  return (
    <nav
      aria-label="Section index"
      className="group pointer-events-none fixed top-1/2 left-6 z-40 hidden -translate-y-1/2 min-[1500px]:block"
    >
      <ul className="pointer-events-auto space-y-1">
        {sections.map((section) => {
          const current = active === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={current ? "true" : undefined}
                className="flex items-center gap-3 py-1.5"
              >
                <span
                  aria-hidden="true"
                  className={`h-px transition-all duration-300 ${
                    current ? "w-7 bg-signal" : "w-3.5 bg-slate group-hover:w-5"
                  }`}
                />
                <span
                  className={`text-xs whitespace-nowrap transition-all duration-300 ${
                    current
                      ? "text-mist opacity-100"
                      : "text-haze opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {section.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
