import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { certificates, education } from "../content";

/**
 * Education and certifications, side by side.
 *
 * Deliberately not on glass. When every surface on the page is a frosted
 * panel, none of them reads as raised — so the sections that are reference
 * material sit on bare ground behind a hairline, and the panels stay with the
 * work they are meant to lift.
 */
export default function Credentials() {
  return (
    <section id="credentials" className="relative py-20 md:py-24">
      <SectionHeading
        title="Where it came from"
        summary="The formal half — a data science diploma, an engineering degree, and the certifications I have kept current since."
      />

      <div className="mx-auto mt-12 grid max-w-[1200px] gap-x-16 gap-y-12 px-6 md:grid-cols-2">
        <Reveal>
          <h3 className="text-xs tracking-[0.14em] text-signal uppercase">Education</h3>
          <ul className="mt-6 space-y-6 border-t border-slate/30 pt-6">
            {education.map((entry) => (
              <li key={entry.school}>
                <p className="text-lg leading-snug font-semibold text-mist">{entry.award}</p>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-haze">{entry.school}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.08}>
          <h3 className="text-xs tracking-[0.14em] text-signal uppercase">Certifications</h3>
          <ul className="mt-6 divide-y divide-slate/25 border-t border-slate/30">
            {certificates.map((cert) => (
              <li
                key={cert.name}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"
              >
                <span>
                  <span className="text-[0.95rem] font-medium text-mist">{cert.name}</span>
                  <span className="block text-sm text-haze">{cert.issuer}</span>
                </span>
                <span className="text-sm whitespace-nowrap text-haze/80 tabular-nums">
                  {cert.when}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
