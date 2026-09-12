import { motion, useReducedMotion, useTransform } from "motion/react";
import { ExternalLink, Github } from "lucide-react";
import GlassCard from "../fx/GlassCard";
import Tilt from "../fx/Tilt";
import CountUp from "../fx/CountUp";
import FlowGlyph from "./FlowGlyph";
import EvalPanel from "./EvalPanel";

/**
 * One card in the deck.
 *
 * The cards are sticky siblings inside a single container, each pinned a few
 * pixels lower than the one before, so a card stays put while the next scrolls
 * up and covers it — leaving a sliver of every card below still showing. (A
 * per-card wrapper cannot do this: it would release the card after its own
 * padding is consumed, long before the next card has travelled into place.)
 *
 * Progress comes from the deck container rather than the card, because a
 * sticky element's own rect stops moving and would read as frozen. Card `i`
 * is being covered during the i-th slice of that progress.
 */
export default function ProjectCard({ project, index, total, progress, onZoom }) {
  const reduced = useReducedMotion();
  const last = index === total - 1;

  const from = index / total;
  const to = (index + 1) / total;
  const scale = useTransform(progress, [from, to], [1, 0.93]);
  const dim = useTransform(progress, [from, to], [0, 0.5]);

  const stacked = !reduced && !last;

  return (
    <motion.div
      style={{
        top: reduced ? undefined : `calc(5.5rem + ${index * 12}px)`,
        scale: stacked ? scale : 1,
      }}
      className="mb-6 md:sticky"
    >
      <GlassCard className="glass-solid relative overflow-hidden p-6 md:p-10">
        <div className="grid gap-8 md:grid-cols-12 md:gap-10">
          {/* left: the case */}
          <div className="md:col-span-7 lg:col-span-6">
            <p className="mb-5 flex items-baseline gap-3 text-sm text-haze">
              <span className="text-signal tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              {project.context}
            </p>

            {project.outcome.value != null ? (
              <p className="flex flex-wrap items-baseline gap-x-3">
                <CountUp
                  value={project.outcome.value}
                  suffix={project.outcome.unit ?? ""}
                  className="text-figure font-semibold text-signal tabular-nums"
                />
                <span className="text-lede text-mist">{project.outcome.label}</span>
              </p>
            ) : (
              <p className="text-title font-semibold text-balance text-mist">
                {project.outcome.label}
              </p>
            )}

            <h3 className="mt-5 text-xl font-semibold text-mist">{project.title}</h3>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-haze">
              <p>
                <span className="font-medium text-mist">The problem. </span>
                {project.problem}
              </p>
              <p>
                <span className="font-medium text-mist">What I built. </span>
                {project.built}
              </p>
              <p>
                <span className="font-medium text-mist">What changed. </span>
                {project.result}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {project.tech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-slate/50 bg-ink/40 px-3 py-1 text-xs text-haze"
                >
                  {tech}
                </span>
              ))}
            </div>

            {(project.demo || project.github) && (
              <div className="mt-5 flex flex-wrap gap-5 text-sm">
                {project.demo && (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
                  >
                    <ExternalLink size={15} />
                    Watch the demo
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-link underline decoration-link/40 underline-offset-4 transition-colors hover:decoration-link"
                  >
                    <Github size={15} />
                    Read the code
                  </a>
                )}
              </div>
            )}
          </div>

          {/* right: the visual.

              Order matters because of the deck: the next card slides up over
              the foot of this one, so only the top of a card is reliably
              visible. Anything that has to be seen belongs in this column, not
              below the grid — which is why the measured results sit here and
              take precedence over the flow glyph. The glyph is no loss on that
              card: the Pipeline section below walks the same path in full. */}
          <div className="flex flex-col gap-5 md:col-span-5 lg:col-span-6">
            {project.evals && <EvalPanel evals={project.evals} />}

            {project.diagram ? (
              <Tilt className="h-full">
                <button
                  type="button"
                  onClick={() => onZoom(project)}
                  data-cursor="Open"
                  aria-label={`Open the ${project.title} architecture diagram`}
                  className="block w-full overflow-hidden rounded-panel border border-slate/40 bg-mist"
                  style={{ transform: "translateZ(40px)" }}
                >
                  <img
                    src={project.diagram}
                    alt={`${project.title} architecture diagram`}
                    loading="lazy"
                    className="block w-full object-cover object-top md:max-h-[19rem]"
                  />
                </button>
              </Tilt>
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-panel border border-slate/35 bg-ink/35 px-6 py-8">
                <FlowGlyph steps={project.flow ?? []} />
              </div>
            )}
          </div>
        </div>

        {/* Dims this card as the next one rises over it. */}
        {stacked && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: dim }}
            className="pointer-events-none absolute inset-0 bg-ink"
          />
        )}
      </GlassCard>
    </motion.div>
  );
}
