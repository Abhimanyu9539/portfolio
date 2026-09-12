import GlassCard from "../fx/GlassCard";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { certificates, education } from "../content";

/**
 * Education and certifications, side by side. Both lists are short, so they
 * share one section rather than each taking a full scroll of their own.
 */
export default function Credentials() {
  return (
    <section id="credentials" className="relative py-24 md:py-32">
      <SectionHeading
        title="Where it came from"
        summary="The formal half — a data science diploma, an engineering degree, and the certifications I have kept current since."
      />

      <div className="mx-auto mt-14 grid max-w-[1200px] gap-5 px-6 md:grid-cols-2">
        <Reveal className="h-full">
          <GlassCard className="h-full p-7 md:p-8">
            <h3 className="text-sm tracking-wide text-signal uppercase">Education</h3>
            <ul className="mt-6 space-y-6">
              {education.map((entry) => (
                <li key={entry.school}>
                  <p className="text-lg leading-snug font-semibold text-mist">{entry.award}</p>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-haze">{entry.school}</p>
                </li>
              ))}
            </ul>
          </GlassCard>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <GlassCard className="h-full p-7 md:p-8">
            <h3 className="text-sm tracking-wide text-signal uppercase">Certifications</h3>
            <ul className="mt-6 divide-y divide-slate/25">
              {certificates.map((cert, i) => (
                <li
                  key={cert.name}
                  className={`flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 ${
                    i === 0 ? "pb-4" : "py-4 last:pb-0"
                  }`}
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
          </GlassCard>
        </Reveal>
      </div>
    </section>
  );
}
