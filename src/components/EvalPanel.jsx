import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Panel from "../fx/Panel";
import { actBar } from "../fx/activation";

const EASE = [0.16, 1, 0.3, 1];

/**
 * Bars on a fixed 0–100 scale rather than normalised to the larger value: the
 * gap between them is the point, and normalising would flatter it.
 */
function Bar({ label, value, unit, after, delay, lit }) {
  const reduced = useReducedMotion();
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 label-mono text-dim">{label}</span>
      <span className="relative h-1.5 flex-1 overflow-hidden bg-line">
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.1, delay, ease: EASE }}
          className={`absolute inset-y-0 left-0 origin-left ${after ? "shadow-[0_0_12px_rgb(204_255_61/0.45)]" : ""}`}
          style={{ width: `${value}%`, ...actBar(value / 100) }}
        />
      </span>
      <span className={`w-12 shrink-0 text-right font-mono text-sm tabular-nums ${after ? "font-semibold text-signal" : "text-mid"}`}>
        {value}
        {unit}
      </span>
    </div>
  );
}

/**
 * The measured-results readout. Only one project carries `evals`, and that is
 * deliberate: it is the single claim on the page with a harness behind it.
 */
export default function EvalPanel({ evals }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const lit = inView || reduced;

  return (
    <Panel
      ref={ref}
      label={<span className="text-signal">measured, not estimated</span>}
      meta={evals.harness}
      className="bg-void/60 p-5 md:p-6"
    >
      <div className="space-y-5">
        {evals.metrics.map((metric, i) => (
          <div key={metric.name}>
            <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3">
              <span className="text-sm font-medium text-fg">{metric.name}</span>
              <span className="chip chip-hot px-1.5 py-0.5 tabular-nums">
                +{metric.after - metric.before}
                {metric.unit}
              </span>
            </div>
            <div className="space-y-2">
              <Bar label="Before" value={metric.before} unit={metric.unit} delay={0.1 + i * 0.12} lit={lit} />
              <Bar label="After" value={metric.after} unit={metric.unit} after delay={0.25 + i * 0.12} lit={lit} />
            </div>
          </div>
        ))}
      </div>

      {evals.also?.length > 0 && (
        <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-dim">
          Also scored on every golden: <span className="text-mid">{evals.also.join(" · ")}</span>
        </p>
      )}
    </Panel>
  );
}
