import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { magmaBar } from "../fx/magma";

const EASE = [0.16, 1, 0.3, 1];

/**
 * The measured-results band at the foot of a project card.
 *
 * Only one project carries `evals`, and that is deliberate: this is the single
 * claim on the page with a harness behind it rather than an outcome someone
 * reported, so it gets a readout of its own instead of a sentence in the prose.
 *
 * Bars are drawn against a fixed 0–100 scale rather than normalised to the
 * larger value, because the gap between them is the entire point — normalising
 * would flatter a small improvement and this one does not need the help.
 */
function Bar({ label, value, unit, tone, delay, lit }) {
  const reduced = useReducedMotion();

  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 text-xs text-haze/70">{label}</span>
      <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/70">
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.1, delay, ease: EASE }}
          // The same ramp as every other score on the page: the after bar ends
          // hot, the before bar ends where it stalled.
          className="absolute inset-y-0 left-0 origin-left rounded-full"
          style={{ width: `${value}%`, ...magmaBar(value / 100) }}
        />
      </span>
      <span
        className={`w-12 shrink-0 text-right text-sm tabular-nums ${
          tone === "after" ? "font-semibold text-signal" : "text-haze"
        }`}
      >
        {value}
        {unit}
      </span>
    </div>
  );
}

export default function EvalPanel({ evals }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="rounded-panel border border-signal/20 bg-ink/50 p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h4 className="text-sm font-semibold text-signal">Measured, not estimated</h4>
        <p className="text-xs text-haze/80">{evals.harness}</p>
      </div>

      <div className="mt-5 space-y-5">
        {evals.metrics.map((metric, i) => (
          <div key={metric.name}>
            <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm font-medium text-mist">{metric.name}</span>
              <span className="rounded-full bg-signal/15 px-2 py-0.5 text-xs font-medium text-signal tabular-nums">
                +{metric.after - metric.before}
                {metric.unit}
              </span>
            </div>
            <div className="space-y-2">
              <Bar
                label="Before"
                value={metric.before}
                unit={metric.unit}
                tone="before"
                delay={0.1 + i * 0.12}
                lit={lit}
              />
              <Bar
                label="After"
                value={metric.after}
                unit={metric.unit}
                tone="after"
                delay={0.25 + i * 0.12}
                lit={lit}
              />
            </div>
          </div>
        ))}
      </div>

      {evals.also?.length > 0 && (
        <p className="mt-5 border-t border-slate/25 pt-4 text-xs leading-relaxed text-haze/80">
          Also scored on every golden:{" "}
          <span className="text-haze">{evals.also.join(" · ")}</span>
        </p>
      )}
    </div>
  );
}
