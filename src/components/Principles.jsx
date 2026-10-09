import { Reveal } from "../fx/Reveal";
import SectionHeading from "./SectionHeading";
import { principles } from "../content";

const GLYPHS = {
  evaluate: (
    <>
      <path d="M8 30 L18 20 L26 26 L40 10" />
      <circle cx="40" cy="10" r="3.5" />
      <path d="M8 38 H40" />
    </>
  ),
  onprem: (
    <>
      <rect x="8" y="10" width="32" height="11" rx="2.5" />
      <rect x="8" y="27" width="32" height="11" rx="2.5" />
      <path d="M14 15.5 h5 M14 32.5 h5" />
      <circle cx="34" cy="15.5" r="1.6" />
      <circle cx="34" cy="32.5" r="1.6" />
    </>
  ),
  observe: (
    <>
      <path d="M4 24 C 12 12, 36 12, 44 24 C 36 36, 12 36, 4 24 Z" />
      <circle cx="24" cy="24" r="6" />
    </>
  ),
};

/**
 * Three habits, set as three columns of a spread rather than three cards.
 * Like Credentials, this is supporting material — it reads better as type on
 * bare ground with a rule between the columns than as one more panel.
 */
export default function Principles() {
  return (
    <section id="approach" className="relative py-20 md:py-24">
      <SectionHeading
        id="approach"
        title="How I work"
        summary="Three habits that decide whether a retrieval system survives contact with real users."
      />

      <div className="mx-auto mt-12 grid max-w-[1200px] gap-x-14 gap-y-12 px-6 md:grid-cols-3">
        {principles.map((principle, i) => (
          <Reveal key={principle.id} delay={i * 0.08} className="h-full">
            <div className="flex h-full flex-col border-t border-slate/30 pt-6">
              <svg
                viewBox="0 0 48 48"
                aria-hidden="true"
                className="size-10 stroke-signal"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {GLYPHS[principle.id]}
              </svg>
              <h3 className="mt-6 text-xl font-bold text-mist stretch-wide">{principle.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-haze">{principle.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <p className="mx-auto mt-10 max-w-[1200px] px-6 text-lede text-mist">
        Based in Surat, India. Open to AI engineer and founding engineer roles.
      </p>
    </section>
  );
}
