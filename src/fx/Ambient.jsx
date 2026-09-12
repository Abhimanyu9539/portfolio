import { motion, useScroll, useTransform } from "motion/react";

/**
 * The layer everything else sits on: a faint measured grid and two slow glows.
 * The glass surfaces blur this, which is what makes them read as glass.
 */
export default function Ambient() {
  const { scrollYProgress } = useScroll();
  const driftA = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const driftB = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const gridShift = useTransform(scrollYProgress, [0, 1], ["0px", "-90px"]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        style={{ y: gridShift }}
        className="absolute -inset-y-32 inset-x-0 opacity-[0.5]"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--color-mist) 12%, transparent) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
            maskImage:
              "radial-gradient(120% 80% at 50% 20%, #000 20%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(120% 80% at 50% 20%, #000 20%, transparent 75%)",
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: driftA }}
        className="drift-a absolute -top-40 -left-40 h-[42rem] w-[42rem] rounded-full bg-link/15 blur-[120px]"
      />
      <motion.div
        style={{ y: driftB }}
        className="drift-b absolute -right-52 bottom-0 h-[38rem] w-[38rem] rounded-full bg-signal/12 blur-[130px]"
      />
    </div>
  );
}
