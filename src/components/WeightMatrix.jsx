import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { skills } from "../content";

/**
 * L5: the toolkit as a weight matrix — a row per cluster, a cell per skill.
 * Hovering a row lights it. The same layout works at every width, so phones
 * no longer need a separate fallback.
 */
export default function WeightMatrix() {
  return (
    <section id="skills" className="relative py-24 md:py-32">
      <SectionHeading
        id="skills"
        title="The toolkit, mapped"
        summary="Six clusters of things I have shipped with, rather than read about."
      />

      <div className="mx-auto mt-12 max-w-[1200px] px-6">
        <Reveal>
          <div className="panel bg-panel/85 p-2 md:p-4">
            <span aria-hidden="true" className="panel-ck" />
            <ul>
              {skills.map((group, r) => (
                <li
                  key={group.name}
                  className="wrow grid gap-3 border-t border-line px-3 py-4 first:border-t-0 md:grid-cols-[15rem_1fr] md:gap-6"
                >
                  <div>
                    <p className="label-mono text-dim">
                      W[{r}] · {group.items.length} weights
                    </p>
                    <h3 className="mt-1 text-[0.95rem] font-medium text-fg transition-colors">{group.name}</h3>
                  </div>
                  <ul className="flex flex-wrap content-start gap-1.5">
                    {group.items.map((item, c) => (
                      <li key={item} className="wcell" style={{ "--i": c }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
