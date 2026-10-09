import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Panel from "../fx/Panel";
import CountUp from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { headlineStat, stats } from "../content";
import { actBar } from "../fx/activation";
import { kickerFor } from "../site.config";

const EASE = [0.16, 1, 0.3, 1];

/**
 * The 0–100 track under the headline figure: where the number started, and
 * how much of the scale the improvement took back. Drawn on the absolute scale
 * rather than normalised, so the remaining five points read as the small gap
 * they are.
 */
function DeltaTrack({ from, to }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="mt-7">
      <div className="relative h-1.5 w-full overflow-hidden bg-line">
        <span className="absolute inset-y-0 left-0 bg-line-2" style={{ width: `${from}%` }} />
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="absolute inset-y-0 origin-left"
          style={{ left: `${from}%`, width: `${to - from}%`, ...actBar((to - from) / to), backgroundPosition: "right" }}
        />
      </div>
      <div className="mt-2.5 flex justify-between label-mono tabular-nums">
        <span className="text-dim">was {from}%</span>
        <span className="text-signal">now {to}%</span>
      </div>
    </div>
  );
}

/** L1: the page's figures as a tensor readout. The one with a harness behind it takes the big cell. */
export default function Stats() {
  return (
    <section id="stats" className="relative py-16 md:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="relative isolate mb-6 w-fit">
          <div aria-hidden="true" className="heading-scrim -inset-y-6 -left-6 -right-10" />
          <p className="kicker">{kickerFor("stats")}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
          <Reveal className="col-span-2 row-span-2 h-full">
            <Panel
              scan
              label="tensor · contextual_recall"
              meta="measured, not estimated"
              className="flex h-full flex-col justify-between bg-panel/85 p-6 md:p-9"
            >
              <div className="mt-6 md:mt-0">
                <p className="text-figure font-semibold text-signal glow-text tabular-nums">
                  <CountUp value={headlineStat.value} suffix={headlineStat.suffix ?? ""} />
                </p>
                <p className="mt-3 text-lede leading-snug text-fg">{headlineStat.label}</p>
                <DeltaTrack from={headlineStat.from} to={headlineStat.value} />
                <p className="mt-5 text-sm leading-relaxed text-mid">{headlineStat.note}</p>
              </div>
            </Panel>
          </Reveal>

          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={0.08 + i * 0.07} className="h-full">
              <Panel label={`dim[${i}]`} className="h-full bg-panel/85 p-5 md:p-6">
                <p className="text-[clamp(1.8rem,2.6vw,2.5rem)] leading-none font-semibold tracking-tight text-fg tabular-nums">
                  <CountUp
                    value={stat.value}
                    prefix={stat.prefix ?? ""}
                    suffix={stat.suffix ?? ""}
                    comma={Boolean(stat.comma)}
                  />
                </p>
                <p className="mt-3 text-sm leading-snug text-mid">{stat.label}</p>
              </Panel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
