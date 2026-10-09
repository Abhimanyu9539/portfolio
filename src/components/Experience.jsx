import { useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import GlassCard from "../fx/GlassCard";
import SectionHeading from "./SectionHeading";
import {
  experience,
  formatMonths,
  inWords,
  projects,
  roleMonths,
  yearsInAI,
  yearsOfExperience,
} from "../content";
import { roleAnchor } from "../retrieval/corpus";

/** Resolves a role's `shipped` ids to the cards in the deck above. */
const byId = new Map(projects.map((project) => [project.id, project]));

function Chip({ children }) {
  return (
    <span className="rounded-full border border-slate/50 bg-ink/40 px-3 py-1 text-xs text-haze">
      {children}
    </span>
  );
}

function Role({ job, index }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const lit = inView || reduced;
  const current = !job.end;

  const shipped = (job.shipped ?? []).map((id) => byId.get(id)).filter(Boolean);

  return (
    <li ref={ref} id={roleAnchor(job)} className="relative scroll-mt-24 pl-10 md:pl-16">
      <span
        aria-hidden="true"
        className={`absolute top-7 left-[-5px] size-[11px] rounded-full border transition-all duration-500 ${
          lit
            ? `border-signal bg-signal glow-signal [--glow-blur:14px] [--glow-strength:45%] ${
                current ? "beacon" : ""
              }`
            : "border-slate bg-ink"
        }`}
      />
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 28 }}
        animate={lit ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.7, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      >
        <GlassCard className="p-6 md:p-8">
          <div className="grid gap-5 md:grid-cols-12 md:gap-10">
            {/* when and where — the time axis, pulled out of the prose */}
            <div className="md:col-span-4 lg:col-span-3">
              {current && (
                <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-1 text-xs font-medium text-signal">
                  Current role
                </p>
              )}
              <p className="text-sm text-mist tabular-nums">{job.period}</p>
              <p className="mt-1 text-sm text-haze">
                {formatMonths(roleMonths(job))} · {job.location}
              </p>
            </div>

            {/* what the job was */}
            <div className="md:col-span-8 lg:col-span-9">
              <h3 className="text-xl font-bold text-mist stretch-wide">{job.role}</h3>
              <p className="mt-1 text-[0.95rem] text-link">{job.company}</p>
              {job.focus && (
                <p className="mt-3 text-[0.95rem] leading-relaxed text-mist/75">{job.focus}</p>
              )}

              <ul className="mt-5 space-y-2.5">
                {job.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="relative pl-5 text-[0.95rem] leading-relaxed text-haze before:absolute before:top-[0.6em] before:left-0 before:size-1 before:rounded-full before:bg-signal/60"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>

              {(job.stack?.length > 0 || shipped.length > 0) && (
                <div className="mt-6 space-y-4 border-t border-slate/25 pt-5">
                  {job.stack?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {job.stack.map((tool) => (
                        <Chip key={tool}>{tool}</Chip>
                      ))}
                    </div>
                  )}

                  {shipped.length > 0 && (
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-haze">
                      <span>Shipped here:</span>
                      {shipped.map((project, i) => (
                        <span key={project.id}>
                          <a
                            href="#work"
                            data-cursor="See the work"
                            className="text-link underline decoration-link/30 underline-offset-4 transition-colors hover:decoration-link"
                          >
                            {project.title}
                          </a>
                          {i < shipped.length - 1 ? "," : ""}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </li>
  );
}

export default function Experience() {
  const railRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 75%", "end 65%"],
  });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // Counted from the dates in content.js, so the sentence cannot go stale.
  const total = inWords(yearsOfExperience);

  return (
    <section id="experience" className="relative overflow-x-clip py-24 md:py-32">
      <SectionHeading
        id="experience"
        title="Where I have built it"
        summary={`${total[0].toUpperCase()}${total.slice(1)} years of software, the last ${inWords(
          yearsInAI,
        )} of them spent putting language models into production.`}
      />

      <div className="mx-auto mt-14 max-w-[1200px] px-6">
        <div ref={railRef} className="relative">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-px bg-slate/35"
          />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute inset-y-0 left-0 w-px origin-top bg-gradient-to-b from-signal via-signal/70 to-link"
          />
          <ol className="space-y-8">
            {experience.map((job, i) => (
              <Role key={job.company} job={job} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
