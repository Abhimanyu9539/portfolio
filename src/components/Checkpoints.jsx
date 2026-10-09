import Panel from "../fx/Panel";
import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { certificates, education } from "../content";

const pad = (n) => String(n).padStart(2, "0");

/** Still L5: the formal half, as the checkpoints the weights were trained from. */
export default function Checkpoints() {
  return (
    <section id="credentials" className="relative py-20 md:py-24">
      <SectionHeading
        id="credentials"
        title="Where it came from"
        summary="The formal half — a data science diploma, an engineering degree, and the certifications I have kept current since."
      />

      <div className="mx-auto mt-12 grid max-w-[1200px] gap-6 px-6 md:grid-cols-2">
        <Reveal className="h-full">
          <Panel label="checkpoints / education" className="h-full bg-panel/85 p-6">
            <ul className="space-y-6">
              {education.map((entry, i) => (
                <li key={entry.school}>
                  <p className="label-mono text-signal">ckpt-{pad(i + 1)}.pt</p>
                  <p className="mt-1.5 text-lg leading-snug font-semibold text-fg">{entry.award}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-mid">{entry.school}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <Panel label="checkpoints / certifications" className="h-full bg-panel/85 p-6">
            <ul className="divide-y divide-line">
              {certificates.map((cert) => (
                <li
                  key={cert.name}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 first:pt-0"
                >
                  <span>
                    <span className="text-[0.95rem] font-medium text-fg">{cert.name}</span>
                    <span className="block text-sm text-mid">{cert.issuer}</span>
                  </span>
                  <span className="label-mono whitespace-nowrap text-dim tabular-nums">{cert.when}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Reveal>
      </div>
    </section>
  );
}
