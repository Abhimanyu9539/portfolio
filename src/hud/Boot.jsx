import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useWorld, worldStore } from "../state/worldStore";
import { markBooted, script } from "./bootScript";

const STEP_MS = [260, 1000, 1500]; // load, tokenize, ready
const DONE_MS = 2100;
const WIPE = { duration: 0.5, ease: [0.7, 0, 0.3, 1] };

/**
 * The model powering on, once per session: it loads what the page really
 * holds, tokenizes the name, and reports ready — then a lime line wipes down
 * the screen and reveals the network. Any key, any click or "skip" ends it at
 * once. The page has rendered underneath the whole time.
 */
export default function Boot() {
  const running = useWorld((s) => s.boot === "running");
  const [step, setStep] = useState(0);

  const finish = useCallback(() => {
    markBooted();
    delete document.documentElement.dataset.booting;
    worldStore.set({ boot: "done" });
  }, []);

  useEffect(() => {
    if (!running) return;
    const timers = STEP_MS.map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    timers.push(setTimeout(finish, DONE_MS));
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, [running, finish]);

  return (
    <AnimatePresence>
      {running && (
        <motion.div
          key="boot"
          role="status"
          aria-label="Loading"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
          transition={WIPE}
          className="fixed inset-0 z-[100] flex items-center bg-void px-6"
        >
          <div className="mx-auto w-full max-w-[40rem] font-mono text-sm leading-7 text-mid">
            <p>
              <span className="text-signal">&gt;</span> {script.init}
            </p>
            {step >= 1 && (
              <div>
                <p>
                  <span className="text-signal">&gt;</span> {script.load}
                </p>
                <span className="mt-1 block h-1 w-full bg-line">
                  <motion.span
                    className="block h-full origin-left bg-signal"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.7, ease: "linear" }}
                  />
                </span>
              </div>
            )}
            {step >= 2 && (
              <div className="mt-2">
                <p>
                  <span className="text-signal">&gt;</span> tokenizing name…
                </p>
                <p className="mt-2 flex flex-wrap gap-1.5">
                  {script.tokens.map((token, i) => (
                    <motion.span
                      key={`${token.text}-${i}`}
                      className="chip"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      {token.text}
                      <sub>{token.id}</sub>
                    </motion.span>
                  ))}
                </p>
              </div>
            )}
            {step >= 3 && (
              <p className="mt-2">
                <span className="text-signal">&gt;</span> {script.ready}{" "}
                <span className="live ml-2 text-signal">live</span>
              </p>
            )}
            <button type="button" onClick={finish} className="mt-8 label-mono text-dim hover:text-fg">
              Skip →
            </button>
          </div>
        </motion.div>
      )}
      {running && (
        <motion.span
          key="boot-wipe"
          aria-hidden="true"
          initial={{ top: "0%", opacity: 0 }}
          animate={{ top: "0%", opacity: 0 }}
          exit={{ top: "100%", opacity: 1 }}
          transition={{ ...WIPE, opacity: { duration: 0.05 } }}
          className="pointer-events-none fixed inset-x-0 z-[101] h-px bg-signal shadow-[0_0_24px_var(--color-signal)]"
        />
      )}
    </AnimatePresence>
  );
}
