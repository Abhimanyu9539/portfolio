import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion, useTransform } from "motion/react";
import { ExternalLink, Github } from "lucide-react";
import Panel from "../fx/Panel";
import CountUp from "../fx/CountUp";
import Decode from "../fx/Decode";
import StreamText from "../fx/StreamText";
import FlowGlyph from "./FlowGlyph";
import EvalPanel from "./EvalPanel";
import { worldStore } from "../state/worldStore";

const pad = (n) => String(n).padStart(2, "0");

function Paragraph({ label, text }) {
  return (
    <div>
      <p className="mb-1 label-mono text-dim">{`// ${label}`}</p>
      <StreamText text={text} className="text-sm leading-relaxed text-mid" />
    </div>
  );
}

/**
 * One card in the deck — one attention head.
 *
 * The cards are sticky siblings inside a single container, each pinned a few
 * pixels lower than the one before, so a card stays put while the next scrolls
 * up and covers it. Progress comes from the deck container, because a sticky
 * element's own rect stops moving. While a card is the one being read, its
 * head lights in the world's attention lattice.
 */
export default function ProjectCard({ project, index, total, progress, onZoom }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.3 });
  const last = index === total - 1;

  const from = index / total;
  const to = (index + 1) / total;
  const scale = useTransform(progress, [from, to], [1, 0.93]);
  const dim = useTransform(progress, [from, to], [0, 0.5]);
  const stacked = !reduced && !last;

  useEffect(() => {
    if (inView) worldStore.set({ head: index });
  }, [inView, index]);

  return (
    <motion.div
      ref={ref}
      style={{ top: reduced ? undefined : `calc(5.5rem + ${index * 12}px)`, scale: stacked ? scale : 1 }}
      className="mb-6 md:sticky"
    >
      <Panel
        label={
          <>
            head {pad(index + 1)} · <span className="text-signal">{project.id}</span>
          </>
        }
        meta={project.context}
        className="bg-panel p-6 md:p-10"
      >
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-7 lg:col-span-6">
            {project.outcome.value != null ? (
              <p className="flex flex-wrap items-baseline gap-x-3">
                <CountUp
                  value={project.outcome.value}
                  suffix={project.outcome.unit ?? ""}
                  className="text-figure font-semibold text-signal glow-text tabular-nums"
                />
                <span className="text-lede text-fg">{project.outcome.label}</span>
              </p>
            ) : (
              <p className="text-title font-semibold text-balance text-fg">{project.outcome.label}</p>
            )}

            <Decode as="h3" text={project.title} className="mt-5 block text-xl font-semibold text-fg" />

            <div className="mt-5 space-y-4">
              <Paragraph label="the problem" text={project.problem} />
              <Paragraph label="what I built" text={project.built} />
              <Paragraph label="what changed" text={project.result} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-1.5">
              {project.tech.map((tech) => (
                <span key={tech} className="chip">
                  {tech}
                </span>
              ))}
            </div>

            {(project.demo || project.github) && (
              <div className="mt-5 flex flex-wrap gap-5">
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 label-mono text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
                  >
                    <ExternalLink size={13} />
                    Watch the demo
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 label-mono text-signal underline decoration-signal/30 underline-offset-4 hover:decoration-signal"
                  >
                    <Github size={13} />
                    Read the code
                  </a>
                )}
              </div>
            )}
          </div>

          {/* The next card slides over the foot of this one, so anything that
              has to be seen belongs in this column — measured results first. */}
          <div className="flex flex-col gap-5 md:col-span-5 lg:col-span-6">
            {project.evals && <EvalPanel evals={project.evals} />}

            {project.diagram ? (
              <button
                type="button"
                onClick={() => onZoom(project)}
                data-cursor="Open"
                aria-label={`Open the ${project.title} architecture diagram`}
                className="block w-full overflow-hidden border border-line-2 bg-fg"
              >
                <img
                  src={project.diagram}
                  alt={`${project.title} architecture diagram`}
                  loading="lazy"
                  className="block w-full object-cover object-top md:max-h-[19rem]"
                />
              </button>
            ) : (
              <div className="flex flex-1 items-center justify-center border border-line bg-void/50 px-6 py-8">
                <FlowGlyph steps={project.flow ?? []} />
              </div>
            )}
          </div>
        </div>

        {stacked && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 bg-void"
          />
        )}
      </Panel>
    </motion.div>
  );
}
