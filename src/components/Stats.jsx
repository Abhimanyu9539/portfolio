import GlassCard from "../fx/GlassCard";
import CountUp from "../fx/CountUp";
import { Reveal } from "../fx/Reveal";
import { stats } from "../content";

export default function Stats() {
  return (
    <section id="stats" className="relative py-14 md:py-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-4 px-6 md:grid-cols-4">
        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.07} className="h-full">
            <GlassCard className="h-full p-5 md:p-7">
              <p className="text-[clamp(2.1rem,3.4vw,3.1rem)] leading-none font-semibold tracking-tight text-signal tabular-nums">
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
