import { useMemo, useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import Panel from "../fx/Panel";
import SectionHeading from "./SectionHeading";
import { experience, formatMonths, inWords, projects, roleMonths, yearsInAI, yearsOfExperience } from "../content";
import { roleAnchor } from "../retrieval/corpus";
import { epochs, lossPath } from "./training";

const EASE = [0.16, 1, 0.3, 1];
const byId = new Map(projects.map((project) => [project.id, project]));
const runs = epochs(experience);
const runOf = new Map(runs.map((run) => [run.job, run]));
const pad = (n) => String(n).padStart(2, "0");

/** The run as a whole: a stylised loss curve, epochs marked, no values on any axis. */
function LossCurve() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const d = useMemo(() => lossPath(), []);

  return (
    <figure ref={ref} className="panel bg-panel/80 p-5 md:p-6">
      <span aria-hidden="true" className="panel-ck" />
      <figcaption className="mb-4 flex justify-between gap-4 label-mono text-dim">
        <span>Training loss · stylised, no values</span>
        <span>Time in role →</span>
      </figcaption>
      <svg
        viewBox="0 0 1000 180"
        className="block h-auto w-full"
        role="img"
        aria-label={`A stylised training-loss curve falling across ${runs.length} epochs: ${runs
          .map((r) => r.job.company)
          .join(", then ")}.`}
      >
        {runs.slice(1).map((run) => (
          <line
            key={run.job.company}
            x1={run.from * 1000}
            x2={run.from * 1000}
            y1="0"
            y2="180"
            stroke="var(--color-line-2)"
            strokeDasharray="3 5"
          />
        ))}
        <motion.path
          d={d}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="1.5"
          initial={reduced ? false : { pathLength: 0 }}
          animate={inView || reduced ? { pathLength: 1 } : undefined}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>
      <div
        className="mt-3 grid label-mono text-dim"
        style={{ gridTemplateColumns: runs.map((r) => `${(r.to - r.from).toFixed(4)}fr`).join(" ") }}
      >
        {runs.map((run) => (
          <span key={run.job.company} className="pr-2 sm:truncate">
            E{run.epoch} · {run.job.company}
          </span>
        ))}
      </div>
    </figure>
  );
}

function Role({ job, index }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const lit = inView || reduced;
  const current = !job.end;
  const run = runOf.get(job);
  const shipped = (job.shipped ?? []).map((id) => byId.get(id)).filter(Boolean);

  return (
    <li ref={ref} id={roleAnchor(job)} className="relative scroll-mt-24 pl-8 md:pl-14">
      <span
        aria-hidden="true"
        className={`absolute top-7 left-[-4px] size-[9px] border transition-all duration-500 ${
          lit ? "border-signal bg-signal shadow-[0_0_12px_var(--color-signal)]" : "border-line-2 bg-void"
        }`}
      />
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 28 }}
        animate={lit ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 0.7, delay: index * 0.06, ease: EASE }}
      >
        <Panel
          label={
            <>
              epoch {pad(run.epoch)}/{pad(run.of)} · <span className="text-signal">{run.phase}</span>
            </>
          }
          meta={current ? <span className="live text-signal">current run</span> : "complete"}
          className="bg-panel/85 p-6 md:p-8"
        >
          <div className="grid gap-5 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4 lg:col-span-3">
              <p className="font-mono text-sm text-fg tabular-nums">{job.period}</p>
              <p className="mt-1 text-sm text-mid">
                {formatMonths(roleMonths(job))} · {job.location}
              </p>
            </div>

            <div className="md:col-span-8 lg:col-span-9">
              <h3 className="text-xl font-semibold text-fg">{job.role}</h3>
              <p className="mt-1 text-[0.95rem] text-signal">{job.company}</p>
              {job.focus && <p className="mt-3 text-[0.95rem] leading-relaxed text-fg/80">{job.focus}</p>}

              <ul className="mt-5 space-y-2.5">
                {job.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="relative pl-5 text-[0.95rem] leading-relaxed text-mid before:absolute before:left-0 before:font-mono before:text-signal before:content-['›']"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>

              {(job.stack?.length > 0 || shipped.length > 0) && (
                <div className="mt-6 space-y-4 border-t border-line pt-5">
                  {job.stack?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {job.stack.map((tool) => (
                        <span key={tool} className="chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                  {shipped.length > 0 && (
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-mid">
                      <span className="label-mono text-dim">Shipped here</span>
                      {shipped.map((project, i) => (
                        <span key={project.id}>
                          <a
                            href="#work"
                            data-cursor="See the work"
                            className="text-fg underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-signal"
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
        </Panel>
      </motion.div>
    </li>
  );
}

/** L4: the roles as epochs of one training run, newest first, with the run's curve above them. */
export default function TrainingLog() {
  const railRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 75%", "end 65%"] });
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
        <LossCurve />
        <div ref={railRef} className="relative mt-14">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-line-2" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: fill }}
            className="absolute inset-y-0 left-0 w-px origin-top bg-signal"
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
