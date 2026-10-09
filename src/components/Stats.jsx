import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import GlassCard from "../fx/GlassCard";
import CountUp from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { headlineStat, stats } from "../content";
import { magmaBar } from "../fx/magma";

const EASE = [0.16, 1, 0.3, 1];

/**
 * The 0–100 track under the headline figure: where the number started, and how
 * much of the scale the improvement took back. Drawn on the absolute scale
 * rather than normalised, so the remaining five points read as the small gap
 * they are instead of being stretched to fill the box.
 */
function DeltaTrack({ from, to }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const lit = inView || reduced;

  return (
    <div ref={ref} className="mt-7">
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-ink/70">
        <span
          className="absolute inset-y-0 left-0 rounded-full bg-slate/70"
          style={{ width: `${from}%` }}
        />
        {/* The gain shows the hot end of a ramp that spans the whole 0–`to`
            range, so it reads as the top of one scale, not a new one. */}
        <motion.span
          initial={reduced ? false : { scaleX: 0 }}
          animate={lit ? { scaleX: 1 } : undefined}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="absolute inset-y-0 origin-left rounded-full"
          style={{
            left: `${from}%`,
            width: `${to - from}%`,
            ...magmaBar((to - from) / to),
            backgroundPosition: "right",
          }}
        />
      </div>
      <div className="mt-2.5 flex justify-between text-xs text-haze/70 tabular-nums">
        <span>was {from}%</span>
        <span className="text-signal">now {to}%</span>
      </div>
    </div>
  );
}

export default function Stats() {
  return (
    <section id="stats" className="relative py-14 md:py-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-4 px-6 md:grid-cols-4 md:grid-rows-2">
        {/* The one figure with a harness behind it takes the big cell. */}
        <Reveal className="col-span-2 row-span-2 h-full">
          <GlassCard className="flex h-full flex-col justify-between p-6 md:p-9">
            <p className="text-sm font-semibold text-signal">Measured, not estimated</p>

            <div className="mt-8 md:mt-0">
              <p className="text-figure font-bold text-mist tabular-nums stretch-wide">
                <CountUp value={headlineStat.value} suffix={headlineStat.suffix ?? ""} />
              </p>
              <p className="mt-3 text-lede leading-snug text-mist">{headlineStat.label}</p>
              <DeltaTrack from={headlineStat.from} to={headlineStat.value} />
              <p className="mt-5 text-sm leading-relaxed text-haze">{headlineStat.note}</p>
            </div>
          </GlassCard>
        </Reveal>

        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={0.08 + i * 0.07} className="h-full">
            <GlassCard className="h-full p-5 md:p-6">
              <p className="text-[clamp(1.8rem,2.6vw,2.5rem)] leading-none font-bold tracking-tight text-signal tabular-nums stretch-wide">
                <CountUp
                  value={stat.value}
                  prefix={stat.prefix ?? ""}
                  suffix={stat.suffix ?? ""}
                  comma={Boolean(stat.comma)}
                />
              </p>
              <p className="mt-3 text-sm leading-snug text-haze">{stat.label}</p>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
