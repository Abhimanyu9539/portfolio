import { useEffect, useState } from "react";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import Constellation from "./Constellation";
import { skills } from "../content";

/** Labels in the star map are unreadable on a phone, so small screens get
 *  the same grouping as plain chips instead. */
function ChipClusters() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {skills.map((group) => (
        <div key={group.name} className="border-t border-slate/30 pt-4">
          <h3 className="text-sm font-medium text-signal">{group.name}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li
                key={item}
                className="rounded-full border border-slate/50 bg-ink/40 px-3 py-1 text-xs text-haze"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * The ground is what breaks the column here, not the content: a darker
 * full-bleed well with no border, distinct from the lighter bordered band the
 * Pipeline section sits in. The map itself stays inside a sane measure, so the
 * index rail still has margin to live in at wide viewports.
 */
export default function Skills() {
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-abyss py-24 md:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto h-[36rem] max-w-[70rem] rounded-full bg-link/[0.07] blur-[130px]"
      />

      <div className="relative">
        <SectionHeading
          id="skills"
          title="The toolkit, mapped"
          summary={
            wide
              ? "Six clusters of things I have shipped with. Hover a cluster to light it up."
              : "Six clusters of things I have shipped with, rather than read about."
          }
        />

        <div className="mx-auto mt-14 max-w-[1440px] px-6">
          <Reveal>{wide ? <Constellation /> : <ChipClusters />}</Reveal>
        </div>
      </div>
    </section>
  );
}
